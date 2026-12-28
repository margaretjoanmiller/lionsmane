import { createHash } from 'node:crypto';

import { Loaded, wrap } from '@mikro-orm/core';
import { Readability } from '@mozilla/readability';
import { isAfter } from 'date-fns';
import createDomPurify, { type WindowLike } from 'dompurify';
import {
  AtomFeed,
  generateOpml,
  ItunesNs,
  JsonFeed,
  type MediaNs,
  Opml,
  parseFeed,
  parseOpml,
  RdfFeed,
  RssFeed,
  YtNs,
} from 'feedsmith';
import { JSDOM } from 'jsdom';
import { concat, find, flatMap, map, pipe, uniqueBy } from 'remeda';
import { isDefined, isPresent } from 'ts-extras';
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
  hasSourceId: boolean;
}

function storableSize(size: number | undefined): number | undefined {
  return Number.isSafeInteger(size) && size! >= 0 ? size : undefined;
}

function cleanStrings<T>(value: T): T {
  if (typeof value === 'string')
    return value.replaceAll('\0', '').replace(/\p{Surrogate}/gu, '\ufffd') as T;
  if (Array.isArray(value)) return value.map(cleanStrings) as T;
  if (value === null || typeof value !== 'object' || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanStrings(v)])) as T;
}

export function parseCleanFeed(raw: string) {
  return cleanStrings(
    parseFeed(raw, {
      parseDateFn: (value) => {
        const date = new Date(value);
        return (Number.isNaN(date.getTime()) ? undefined : date) as Date;
      },
    }),
  );
}

/** Undated items always pass; they get a date when they are first stored. */
function isWithinCutoff(date: Date | undefined, cutoff: Date | null): boolean {
  return !date || cutoff === null || isAfter(date, cutoff);
}

function plainTextToHtml(text: string | undefined): string | undefined {
  return text
    ?.replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/\r?\n/g, '<br>\n');
}

function formatAuthor(author: { name?: string; email?: string; link?: string }) {
  const { name, email, link } = author;
  return [name, name && email ? `<${email}>` : email, link].filter(Boolean).join(' ') || undefined;
}

// media:description is plain text unless it says otherwise.
function mediaDescription(media: MediaNs.ItemOrFeed | undefined): string | undefined {
  const description =
    media?.description ?? media?.groups?.map((g) => g.description).find(isPresent);
  return description?.type === 'html' ? description.value : plainTextToHtml(description?.value);
}

/** Picks the link to the page an Atom entry or feed describes. */
export function pickArticleLink(links: Array<AtomFeed.Link<Date>> | undefined): string | undefined {
  return links?.find((l) => !isPresent(l.rel) || l.rel === 'alternate')?.href;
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
    .filter((i) => isWithinCutoff(i.updated ?? i.published, cutoff))
    .map((i) => {
      const url = pickArticleLink(i.links);
      const hash = resolveHash(
        i.id,
        url,
        joined(i.title?.value, dateKey(i.published ?? i.updated)),
      );

      if (!hash) return null;

      return {
        hasSourceId: hasText(i.id),
        article: {
          title: i.title?.value || undefined,
          url,
          hash,
          description: i.summary?.value ?? mediaDescription(i.media),
          rawContent: i.content?.value,
          published: i.published ?? i.updated,
          updated: i.updated,
          categories: i.categories?.map((c) => c.label).filter(isPresent),
          authors: i.authors
            ?.map((a) => formatAuthor({ name: a.name, email: a.email }))
            .filter(isDefined),
          image: extractAtomImage(i),
          media: i.media?.contents,
          itunes: i.itunes,
          youtube: i.yt,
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
    .map((i) => ({
      ...i,
      published: i.pubDate ?? i.dc?.dates?.find(isPresent) ?? i.atom?.published,
    }))
    .filter((i) => isWithinCutoff(i.published, cutoff))
    .map((i) => {
      const hash = resolveHash(i.guid?.value, i.link, joined(i.title, dateKey(i.published)));
      if (!hash) return null;

      return {
        hasSourceId: hasText(i.guid?.value),
        article: {
          title: i.title || undefined,
          url: i.link,
          hash,
          description: i.description,
          rawContent: i.content?.encoded,
          published: i.published,
          updated: i.atom?.updated,
          categories: i.categories?.map((c) => c.name).filter(isPresent),
          authors: i.authors?.map(formatAuthor).filter(isDefined) ?? i.dc?.creators,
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
    .filter((i) => isWithinCutoff(i.date_published, cutoff))
    .map((i) => {
      const hash = resolveHash(
        i.id,
        i.url,
        i.external_url,
        joined(i.title, dateKey(i.date_published)),
      );
      if (!hash) return null;

      return {
        hasSourceId: hasText(i.id),
        article: {
          title: i.title || undefined,
          url: i.url,
          hash,
          description: i.summary,
          rawContent: i.content_html || plainTextToHtml(i.content_text),
          published: i.date_published,
          updated: i.date_modified,
          authors: i.authors
            ?.map((a) => formatAuthor({ name: a.name, email: a.url }))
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
    .map((i) => ({ ...i, published: i.atom?.published ?? i.dc?.dates?.find(isPresent) }))
    .filter((i) => isWithinCutoff(i.published, cutoff))
    .map((i) => {
      const hash = resolveHash(i.atom?.id, i.rdf?.about, i.link);
      if (!hash) return null;

      return {
        hasSourceId: hasText(i.atom?.id, i.rdf?.about),
        article: {
          title: i.title || undefined,
          url: i.link,
          hash,
          image: extractRdfImage(i),
          media: i.media?.contents,
          description: i.description,
          rawContent: i.content?.encoded,
          published: i.published,
          updated: i.atom?.updated,
          authors: i.atom?.authors?.map((a) => a.name).filter(isDefined) ?? i.dc?.creators,
          feedId,
        },
        enclosures: [],
      };
    })
    .filter(isPresent);
}

export function parseArticlesFromXml(
  feedXml: string,
  cutoff: Date | null,
  feedId: string,
): Array<ParsedItem> {
  const items = match(parseCleanFeed(feedXml))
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

  return items.map((item) => ({
    ...item,
    enclosures: item.enclosures.map((e) => ({ ...e, size: storableSize(e.size) })),
  }));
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
  const readableHtml = readableRaw?.content;

  const descriptionEl = doc.createElement('div');
  descriptionEl.innerHTML = cleanDescription;

  const readableText = find(
    [readableRaw?.textContent, descriptionEl.textContent],
    (text) => !!text?.trim(),
  );

  return {
    rawContent: cleanContent,
    textContent: readableText || null,
    htmlContent: readableHtml || null,
    cleanDescription: cleanDescription,
  };
}

export function hashSource(input: string): string {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

export function joined(a: string | null | undefined, b: string | null | undefined): string | null {
  const left = a?.trim(); // handles " " case
  const right = b?.trim();
  return left && right ? `${left}/${right}` : null;
}

function hasText(...candidates: Array<string | null | undefined>): boolean {
  return candidates.some((c) => !!c?.trim());
}

export function resolveHash(...candidates: Array<string | null | undefined>): string | null {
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
    lastChecked: sub.feed.lastChecked?.toISOString(),
    updated: sub.feed.updated?.toISOString(),
    folderId: sub.folder?.id ?? null,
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
        node.title?.trim() || (typeof node.text === 'string' ? node.text.trim() : undefined);

      return concat(
        url ? [{ url, folder }] : [],
        visit(node.outlines ?? [], url ? folder : title?.slice(0, FOLDER_MAX) || folder),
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
