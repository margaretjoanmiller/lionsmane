import { EntityRepository } from '@mikro-orm/core';
import { EnsureRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import { subMonths } from 'date-fns';
import {
  AtomFeed,
  type ItunesNs,
  JsonFeed,
  parseFeed,
  RdfFeed,
  RssFeed,
  type YtNs,
} from 'feedsmith';
import { isDefined } from 'ts-extras';
import { match, P } from 'ts-pattern';

import { Feeds } from '../entities/Feeds.js';
import { FetcherService } from '../fetcher/fetcher.service.js';
import { ArticleReconciliationService } from './article-reconciliation.service.js';
import { calculateNextFetchAt, permanentFailureFetchAt } from './feed-cadence.js';
import { parseArticlesFromXml } from './feeds.utils.js';

const IMPORT_CUTOFF_MONTHS = 3;

export interface FeedSnapshot {
  feed: FeedMetadata;
  xml: string;
  etag: string | null;
  lastModified: string | null;
}

export interface FeedMetadata {
  title: string;
  subtitle?: string;
  url: string;
  siteUrl: string;
  updated?: Date;
  categories?: Array<string>;
  itunes?: ItunesNs.Feed | null;
  youtube?: YtNs.Feed | null;
  icon?: string;
}

@Injectable()
export class FeedIngestionService {
  constructor(
    @InjectRepository(Feeds)
    private readonly feedRepo: EntityRepository<Feeds>,
    private readonly em: EntityManager,
    private readonly fetcher: FetcherService,
    private readonly articleReconciliation: ArticleReconciliationService,
  ) {}

  async fetchSnapshot(url: string, signal: AbortSignal): Promise<FeedSnapshot> {
    const urlObj = new URL(url);

    const resp = await this.fetcher.safeFetch(urlObj.toString(), signal);

    const parsedFeed = parseFeed(resp.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    const feed = match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) => parseAtomFeed(f, urlObj))
      .with({ format: 'rss', feed: P.select() }, (f) => parseRssFeed(f, urlObj))
      .with({ format: 'json', feed: P.select() }, (f) => parseJsonFeed(f, urlObj))
      .with({ format: 'rdf', feed: P.select() }, (f) => parseRdfFeed(f, urlObj))
      .exhaustive();

    if (!feed.icon) {
      feed.icon = await this.getFavicon(new URL(feed.siteUrl, urlObj), signal);
    }
    return {
      feed,
      xml: resp.text,
      etag: resp.etag ?? null,
      lastModified: resp.lastModified ?? null,
    };
  }

  async importInitialArticles(feedId: string, snapshot: FeedSnapshot): Promise<void> {
    const cutoff = subMonths(new Date(), IMPORT_CUTOFF_MONTHS);
    const articles = parseArticlesFromXml(snapshot.xml, cutoff, feedId);

    await this.articleReconciliation.persist(articles, feedId);
  }

  @EnsureRequestContext()
  async refreshFeed(feedId: string, signal: AbortSignal): Promise<void> {
    const feed = await this.feedRepo.findOneOrFail({
      id: feedId,
    });

    const feedXml = await this.fetcher.safeFetch(
      feed.url,
      signal,
      feed.etagHeader,
      feed.lastModifiedHeader,
    );

    if (feedXml.text === 'Not-Modified') {
      const checkedAt = new Date();
      feed.lastChecked = checkedAt;
      this.clearFeedErrors(feed);
      feed.nextFetchAt = calculateNextFetchAt(feed.fetchIntervalMinutes, 0, checkedAt);
      await this.em.flush();
      return;
    }

    feed.etagHeader = feedXml.etag ?? null;
    feed.lastModifiedHeader = feedXml.lastModified ?? null;

    const articles = parseArticlesFromXml(feedXml.text, null, feed.id);

    feed.lastChecked = new Date();

    await this.articleReconciliation.persist(articles, feed.id);
    // The feed fetched and parsed cleanly, so previous failures are stale.
    this.clearFeedErrors(feed);
    feed.nextFetchAt = calculateNextFetchAt(feed.fetchIntervalMinutes, 0, feed.lastChecked);
    await this.em.flush();
  }

  @EnsureRequestContext()
  async addFeedError(
    feedId: string,
    parsingError: string,
    options: { permanent?: boolean; retryAfterMs?: number } = {},
  ): Promise<void> {
    const feed = await this.feedRepo.findOneOrFail({
      id: feedId,
    });

    // parsingErrorMessage is varchar(256); error messages can be longer.
    feed.parsingErrorMessage = parsingError.slice(0, 256);
    feed.parsingErrorCount++;

    const now = new Date();
    if (options.retryAfterMs !== undefined) {
      feed.nextFetchAt = new Date(now.getTime() + options.retryAfterMs);
    } else if (options.permanent) {
      feed.nextFetchAt = permanentFailureFetchAt(now);
    } else {
      feed.nextFetchAt = calculateNextFetchAt(
        feed.fetchIntervalMinutes,
        feed.parsingErrorCount,
        now,
      );
    }

    await this.em.flush();
  }

  private clearFeedErrors(feed: Feeds): void {
    feed.parsingErrorMessage = null;
    feed.parsingErrorCount = 0;
  }

  private async getFavicon(siteUrl: URL, signal: AbortSignal): Promise<string | undefined> {
    try {
      const page = await this.fetcher.safeFetch(siteUrl.toString(), signal);
      const $ = cheerio.load(page.text);

      const candidates = $('link[rel~="icon" i], link[rel~="apple-touch-icon" i]')
        .toArray()
        .map((el) => ({
          href: $(el).attr('href')?.trim(),
          size: largestIconSize($(el).attr('sizes')),
        }))
        .filter((c): c is { href: string; size: number } => !!c.href);

      let best: { href: string; size: number } | undefined;
      for (const c of candidates) {
        if (!best || c.size > best.size) best = c;
      }

      if (best) {
        return new URL(best.href, siteUrl).toString();
      }
    } catch {}

    try {
      const fallback = new URL('/favicon.ico', siteUrl).toString();
      await this.fetcher.safeFetch(fallback, signal);
      return fallback;
    } catch {
      return undefined;
    }
  }
}

function largestIconSize(sizes: string | undefined): number {
  if (!sizes) return 0;
  let max = 0;
  for (const token of sizes.toLowerCase().split(/\s+/)) {
    if (token === 'any') return Number.POSITIVE_INFINITY;
    const m = /^(\d+)x(\d+)$/.exec(token);
    if (m) max = Math.max(max, Number(m[1]), Number(m[2]));
  }
  return max;
}

function parseAtomFeed(feed: AtomFeed.Feed<Date>, url: URL): FeedMetadata {
  return {
    title: feed.title?.value || url.toString(),
    subtitle: feed.subtitle?.value,
    url: url.toString(),
    siteUrl: feed.links?.at(0)?.href || url.origin,
    updated: feed.updated,
    categories: feed.categories?.map((c) => c.label).filter(isDefined) || [],
    itunes: feed.itunes,
    youtube: feed.yt,
    icon: feed.icon,
  };
}

function parseRssFeed(feed: RssFeed.Feed<Date>, url: URL): FeedMetadata {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.link || url.origin,
    categories: feed.categories?.map((c) => c.name).filter(isDefined) || [],
    itunes: feed.itunes,
    youtube: null,
  };
}

function parseJsonFeed(feed: JsonFeed.Feed<Date>, url: URL): FeedMetadata {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.home_page_url || url.origin,
    categories: [],
    icon: feed.icon,
    itunes: null,
    youtube: null,
  };
}

function parseRdfFeed(feed: RdfFeed.Feed<Date>, url: URL): FeedMetadata {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.link || url.origin,
    categories: [],
    itunes: null,
    youtube: null,
  };
}
