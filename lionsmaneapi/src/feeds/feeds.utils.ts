import { createHash } from 'node:crypto';

import { Loaded, wrap } from '@mikro-orm/core';
import { Readability } from '@mozilla/readability';
import * as cheerio from 'cheerio';
import { isAfter } from 'date-fns';
import createDomPurify, { type WindowLike } from 'dompurify';
import {
  AtomFeed,
  generateOpml,
  ItunesNs,
  JsonFeed,
  Opml,
  parseFeed,
  parseOpml,
  RdfFeed,
  RssFeed,
  YtNs,
} from 'feedsmith';
import { JSDOM } from 'jsdom';
import { clamp, concat, find, flatMap, map, pipe, uniqueBy } from 'remeda';
import { isDefined, isPresent, isPropertyDefined } from 'ts-extras';
import { match, P } from 'ts-pattern';
import { Merge } from 'type-fest';

import { NewArticle } from '../articles/dto/article.zod.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { tryParseFetchableUrl } from '../fetcher/fetcher.utils.js';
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
  article: Merge<NewArticle, { feedId: string; hash: string }> & {
    itunes?: ItunesNs.Item | null;
    youtube?: YtNs.Item | null;
  };
  enclosures: Array<ParsedEnclosure>;
}

export function isUsableDate(
  date: Date | null | undefined,
  cutoff: Date | null,
): boolean {
  if (!date || Number.isNaN(date.getTime())) return false;
  return cutoff === null || isAfter(date, cutoff);
}

export function dateKey(date: Date | null | undefined): string | null {
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
}

export function parseArticlesAtom(
  items: Array<AtomFeed.Entry<Date>>,
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter((i) => i.published || i.updated)
    .filter((i) => {
      if (i.updated) return isUsableDate(i.updated, cutoff);
      if (i.published) return isUsableDate(i.published, cutoff);
      return false;
    })
    .map((i) => {
      const hash = resolveHash(
        i.id,
        i.links?.at(0)?.href,
        joined(i.title?.value, dateKey(i.published ?? i.updated)),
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
            ?.map((a) => (a.email ? `${a.name} <${a.email}>` : a.name))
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
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('pubDate'))
    .filter((i) => isUsableDate(i.pubDate, cutoff))
    .map((i) => {
      const hash = resolveHash(
        i.guid?.value,
        i.link,
        joined(i.title, dateKey(i.pubDate)),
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
          updated: i.atom?.updated,
          categories: i.categories?.map((c) => c.name).filter(isPresent),
          authors: i.authors
            ?.map((a) =>
              a.email
                ? `${a.name} <${a.email}> ${a.link}`
                : `${a.name} ${a.link}`.trimEnd(),
            )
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
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('date_published'))
    .filter((i) => isUsableDate(i.date_published, cutoff))
    .map((i) => {
      const hash = resolveHash(
        i.id,
        i.url,
        i.external_url,
        joined(i.title, dateKey(i.date_published)),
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
          updated: i.date_modified,
          authors: i.authors
            ?.map((a) => (a.url ? `${a.name} <${a.url}>` : a.name))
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
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  return items
    .filter(isPropertyDefined('atom'))
    .filter((i) => i.atom?.published && isUsableDate(i.atom?.published, cutoff))
    .map((i) => {
      if (i.atom?.published) {
        const hash = resolveHash(i.atom?.id, i.rdf?.about, i.link);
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
            updated: i.atom?.updated,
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

export function parseArticlesFromXml(
  feedXml: string,
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  const parsedFeed = parseFeed(feedXml, {
    parseDateFn: (raw) => new Date(raw),
  });

  return match(parsedFeed)
    .with({ format: 'atom', feed: P.select() }, (f) =>
      f.entries ? parseArticlesAtom(f.entries, cutoff, feedId) : [],
    )
    .with({ format: 'rss', feed: P.select() }, (f) =>
      f.items ? parseArticlesRss(f.items, cutoff, feedId) : [],
    )
    .with({ format: 'json', feed: P.select() }, (f) =>
      f.items ? parseArticlesJson(f.items, cutoff, feedId) : [],
    )
    .with({ format: 'rdf', feed: P.select() }, (f) =>
      f.items ? parseArticlesRdf(f.items, cutoff, feedId) : [],
    )
    .exhaustive();
}

export function cleanRaw(newArt: NewArticle) {
  const dom = new JSDOM('');
  const purify = createDomPurify(dom.window as unknown as WindowLike);
  const cleanContent = purify.sanitize(newArt.rawContent || '');
  const cleanDescription = purify.sanitize(newArt.description || '');
  const doc = dom.window.document;
  doc.open();
  doc.write(cleanContent);
  doc.close();

  const readableRaw = new Readability(doc).parse();
  const readableText = readableRaw?.textContent;
  const readableHtml = readableRaw?.content;

  return {
    rawContent: cleanContent,
    textContent: readableText || null,
    htmlContent: readableHtml || null,
    cleanDescription: cheerio.load(cleanDescription).text(),
  };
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
type Outline = Opml.Outline<string>;
const FOLDER_MAX = 100; // folders.name is varchar(100)

export const MAX_OPML_BYTES = 1024 * 1024;
export const MAX_OPML_FEEDS = 2000;

export interface OpmlFeed {
  url: string;
  folder: string | undefined;
}

function normalizeFeedUrl(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  return tryParseFetchableUrl(trimmed)?.toString();
}
export function getFeedsFromOpml(xml: string) {
  const visit = (nodes: Array<Outline>, folder?: string): Array<OpmlFeed> =>
    flatMap(nodes, (node) => {
      const url = normalizeFeedUrl(node.xmlUrl);
      const title =
        node.title?.trim() ||
        (typeof node.text === 'string' ? node.text.trim() : undefined);

      return concat(
        url ? [{ url, folder }] : [],
        visit(
          node.outlines ?? [],
          url ? folder : title?.slice(0, FOLDER_MAX) || folder,
        ),
      );
    });

  return pipe(
    visit(parseOpml(xml).body?.outlines ?? []),
    uniqueBy((f) => f.url),
  );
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

interface Bounds {
  baseMs: number;
  minMs: number;
  maxMs: number;
}

export function nextIntervalMs(
  { baseMs, minMs, maxMs }: Bounds,
  consecutiveFailures: number,
  hintMs: number | null,
  random: () => number = Math.random,
): number {
  const preferred = hintMs ?? baseMs;
  const backedOff =
    consecutiveFailures === 0
      ? preferred
      : preferred * 2 ** consecutiveFailures;
  const bounded = clamp(backedOff, { min: minMs, max: maxMs });
  const jitter = 0.9 + random() * 0.2; // ±10%, spreads retries out
  return Math.round(bounded * jitter);
}
