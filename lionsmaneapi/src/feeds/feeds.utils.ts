import { createHash } from 'node:crypto';
import { Loaded, wrap } from '@mikro-orm/core';
import { Readability } from '@mozilla/readability';
import { isAfter, subWeeks } from 'date-fns';
import createDomPurify, { type WindowLike } from 'dompurify';
import {
  AtomFeed,
  generateOpml,
  JsonFeed,
  parseOpml,
  RdfFeed,
  RssFeed,
} from 'feedsmith';
import { JSDOM } from 'jsdom';
import { find, map, pipe } from 'remeda';
import { isDefined, isPresent, isPropertyDefined } from 'ts-extras';
import { Merge } from 'type-fest';
import { NewArticle } from '../articles/dto/article.zod.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import {
  extractAtomImage,
  extractJsonImage,
  extractRdfImage,
  extractRssImage,
} from '../fetcher/image.js';
import { FeedOut } from './dto/feedOut.zod.js';

export interface ParsedEnclosure {
  url: string;
  mimeType: string | undefined;
  size: number | undefined;
}
export interface ParsedItem {
  article: Merge<NewArticle, { feedId: string; hash: string }>;
  enclosures: Array<ParsedEnclosure>;
}
export function parseArticlesAtom(
  items: Array<AtomFeed.Entry<Date>>,
  lastChecked: Date,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter((i) => i.published || i.updated)
    .filter((i) => {
      if (i.updated) return isAfter(i.updated, cutoffDate(lastChecked));
      else if (i.published)
        return isAfter(i.published, cutoffDate(lastChecked));
      else return false;
    })
    .map((i) => {
      const hash = resolveHash(
        joined(i.content?.value, i.links?.at(0)?.href),
        joined(i.title?.value, i.links?.at(0)?.href),
        i.links?.at(0)?.href,
      );

      if (!hash) return null;

      if (i.published === undefined && i.updated === undefined) {
        return null;
      }

      return {
        article: {
          title: i.title?.value || undefined,
          url: i.links?.at(0)?.href,
          hash,
          description: i.summary?.value,
          rawContent: i.content?.value,
          published: (i.published || i.updated)!,
          updated: i.updated,
          categories: i.categories?.map((c) => c.label).filter(isPresent),
          authors: i.authors
            ?.map((a) => `${a.name} <${a.email}>`)
            .filter(isDefined),
          image: extractAtomImage(i),
          feedId,
        },
        enclosures:
          i.links
            ?.filter((l) => l.rel === 'enclosure')
            .map((l) => {
              if (!l.href) {
                return null;
              }
              return {
                url: l.href,
                mimeType: l.type,
                size: l.length,
              };
            })
            .filter(isPresent) ?? [],
      };
    })
    .filter(isPresent);
}

export function parseArticlesRss(
  items: Array<RssFeed.Item<Date>>,
  lastChecked: Date,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('pubDate'))
    .filter((i) => i.pubDate && isAfter(i.pubDate, cutoffDate(lastChecked)))
    .map((i) => {
      const hash = resolveHash(
        joined(i.content?.encoded, i.link),
        joined(i.title, i.link),
        i.link,
        i.enclosures?.at(0)?.url,
      );
      if (!hash) return null;

      return {
        article: {
          title: i.title || undefined,
          url: i.link,
          hash,
          description: i.description,
          rawContent: i.content?.encoded,
          published: i.pubDate,
          categories: i.categories?.map((c) => c.name).filter(isPresent),
          authors: i.authors
            ?.map((a) => `${a.name} <${a.email}> ${a.link}`)
            .filter(isDefined),
          image: extractRssImage(i),
          media: i.media?.contents,
          itunes: i.itunes,
          feedId,
        },
        enclosures:
          i.enclosures
            ?.map((e) => {
              if (!e.url) {
                return null;
              }
              return {
                url: e.url,
                mimeType: e.type,
                size: e.length,
              };
            })
            .filter(isPresent) ?? [],
      };
    })
    .filter(isPresent);
}

export function parseArticlesJson(
  items: Array<JsonFeed.Item<Date>>,
  lastChecked: Date,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('date_published'))
    .filter(
      (i) =>
        i.date_published && isAfter(i.date_published, cutoffDate(lastChecked)),
    )
    .map((i) => {
      const hash = resolveHash(
        joined(i.external_url, i.content_text),
        joined(i.external_url, i.title),
        i.external_url,
        i.content_text,
      );
      if (!hash) return null;

      return {
        article: {
          title: i.title || undefined,
          url: i.url,
          hash,
          description: i.summary,
          rawContent: i.content_text,
          published: i.date_published,
          authors: i.authors
            ?.map((a) => `${a.name} <${a.url}>`)
            .filter(isDefined),
          image: extractJsonImage(i),
          feedId,
        },
        enclosures:
          i.attachments
            ?.map((a) => {
              if (!a.url) {
                return null;
              }
              return {
                url: a.url,
                mimeType: a.mime_type,
                size: a.size_in_bytes,
              };
            })
            .filter(isPresent) ?? [],
      };
    })
    .filter(isPresent);
}

export function parseArticlesRdf(
  items: Array<RdfFeed.Item<Date>>,
  lastChecked: Date,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('atom'))
    .filter(
      (i) =>
        i.atom?.published &&
        isAfter(i.atom?.published, cutoffDate(lastChecked)),
    )
    .map((i) => {
      if (i.atom?.published) {
        const hash = resolveHash(
          joined(i.content?.encoded, i.link),
          joined(i.title, i.link),
          i.link,
          i.content?.encoded,
        );
        if (!hash) return null;

        return {
          article: {
            title: i.title || undefined,
            url: i.link,
            hash,
            image: extractRdfImage(i),
            media: i.media?.contents,
            description: i.description,
            rawContent: i.content?.encoded,
            published: i.atom?.published,
            authors: i.atom?.authors?.map((a) => a.name).filter(isDefined),
            feedId,
          },
          enclosures: [],
        };
      }
      return null;
    })
    .filter(isPresent);
}

export function cleanRaw(newArt: NewArticle) {
  const window = new JSDOM('').window as unknown;
  const purify = createDomPurify(window as WindowLike);
  const cleanContent = purify.sanitize(newArt.rawContent || '');
  const cleanDescription = purify.sanitize(newArt.description || '');
  const cleanDoc = new JSDOM(cleanContent);
  const readableRaw = new Readability(cleanDoc.window.document).parse();
  const readableText = readableRaw?.textContent;
  const readableHtml = readableRaw?.content;

  const descText = new Readability(
    new JSDOM(cleanDescription).window.document,
  ).parse();
  return {
    rawContent: cleanContent,
    textContent: readableText || null,
    htmlContent: readableHtml || null,
    cleanDescription: descText?.textContent,
  };
}

export function cutoffDate(lastChecked: Date | null): Date {
  return lastChecked ?? subWeeks(new Date(), 6);
}

export function hashSource(input: string): string {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

export function joined(
  a: string | null | undefined,
  b: string | null | undefined,
): string | null {
  const left = a?.trim(); // handles " " case
  const right = b?.trim();
  return left && right ? `${left}/${right}` : null;
}

export function resolveHash(
  ...candidates: Array<string | null | undefined>
): string | null {
  const input = pipe(
    candidates,
    map((c) => c?.trim()),
    find(isPresent), // gets the first passing
  );
  return input ? hashSource(input) : null;
}

export function serializeFeed(sub: Loaded<Subscriptions, 'feed'>): FeedOut {
  return {
    ...wrap(sub.feed).toObject(['subscriptions']),
    lastChecked: sub.feed.lastChecked.toISOString(),
    updated: sub.feed.updated?.toISOString(),
  };
}

export function getFeedsFromOpml(xml: string) {
  const opml = parseOpml(xml);
  const feeds = opml?.body?.outlines?.flatMap((outline) => {
    if (Array.isArray(outline.outlines)) {
      return outline.outlines.map((subOutline) => ({
        title: subOutline.title,
        url: subOutline.xmlUrl!,
        folder: outline.title,
      }));
    } else {
      return {
        title: outline.title,
        url: outline.xmlUrl!,
        folder: undefined,
      };
    }
  });
  return feeds;
}
export function createOpml(feeds: { title: string; url: string }[]) {
  const xml = generateOpml({
    head: {
      title: 'My Feeds',
    },
    body: {
      outlines: feeds.map((feed) => ({
        text: feed.title,
        type: 'rss',
        xmlUrl: feed.url,
      })),
    },
  });
  return xml.toString();
}
