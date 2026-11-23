import { Readable } from 'node:stream';

import {
  EntityRepository,
  LockMode,
  raw,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { Queue } from 'bullmq';
import { subMonths } from 'date-fns';
import { AtomFeed, JsonFeed, parseFeed, RdfFeed, RssFeed } from 'feedsmith';
import pMap from 'p-map';
import { pickBy } from 'remeda';
import { isDefined, isPresent } from 'ts-extras';
import { match, P } from 'ts-pattern';
import { Articles } from '../entities/Articles.js';
import { User } from '../entities/auth/user.js';
import { Feeds } from '../entities/Feeds.js';
import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FetcherService } from '../fetcher/fetcher.service.js';
import { FeedOut } from './dto/feedOut.zod.js';
import { type NewFeed } from './dto/newFeed.zod.js';
import {
  calculateNextFetchAt,
  DEFAULT_FETCH_INTERVAL_MINUTES,
  permanentFailureFetchAt,
} from './feed-cadence.js';
import { FeedJob } from './feeds.consumer.js';
import {
  cleanRaw,
  createOpml,
  getFeedsFromOpml,
  MAX_OPML_FEEDS,
  ParsedItem,
  parseArticlesFromXml,
  serializeFeed,
} from './feeds.utils.js';

const DISPATCH_BATCH_SIZE = 100;
const FEED_CLAIM_LEASE_MS = 15 * 60_000;

@Injectable()
export class FeedsService implements OnModuleInit {
  constructor(
    @InjectRepository(Feeds)
    private readonly feedRepo: EntityRepository<Feeds>,
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    @InjectRepository(Articles)
    private readonly articleRepo: EntityRepository<Articles>,
    private readonly em: EntityManager,
    @InjectQueue('feeds') private feedQueue: Queue<FeedJob>,
    private readonly fetcher: FetcherService,
  ) {}

  private readonly logger = new Logger(FeedsService.name);

  async onModuleInit() {
    await this.feedQueue.upsertJobScheduler(
      'dispatch',
      { pattern: '* * * * *', immediately: false },
      { name: 'dispatch', data: { type: 'dispatch' } },
    );

    const schedulers = await this.feedQueue.getJobSchedulers(0, -1);
    const legacyIds = schedulers.flatMap(({ id }) =>
      id?.startsWith('periodic:') ? [id] : [],
    );
    await pMap(legacyIds, (id) => this.feedQueue.removeJobScheduler(id), {
      concurrency: 5,
    });
  }

  @CreateRequestContext()
  async dispatchDueFeeds(now = new Date()): Promise<number> {
    const claimUntil = new Date(now.getTime() + FEED_CLAIM_LEASE_MS);
    const claimed = await this.em.transactional(async (em) => {
      const dueFeeds = await em.find(
        Feeds,
        {
          nextFetchAt: { $lte: now },
          subscriptions: { $some: {} },
        },
        {
          fields: ['id', 'nextFetchAt'],
          orderBy: { nextFetchAt: 'asc', id: 'asc' },
          limit: DISPATCH_BATCH_SIZE,
          lockMode: LockMode.PESSIMISTIC_PARTIAL_WRITE,
        },
      );

      const scheduledFeeds = dueFeeds.map(({ id, nextFetchAt }) => ({
        id,
        scheduled_for: String(nextFetchAt.getTime()),
      }));

      if (dueFeeds.length > 0) {
        await em.nativeUpdate(
          Feeds,
          { id: { $in: dueFeeds.map(({ id }) => id) } },
          { nextFetchAt: claimUntil },
        );
      }

      return scheduledFeeds;
    });

    if (claimed.length === 0) return 0;

    try {
      await this.feedQueue.addBulk(
        claimed.map(({ id, scheduled_for }) => ({
          name: 'fetch',
          data: { type: 'fetch', feedId: id },
          opts: {
            jobId: `fetch:${id}:${scheduled_for}`,
            attempts: 1,
          },
        })),
      );
      return claimed.length;
    } catch (error) {
      await Promise.all(
        claimed.map(({ id, scheduled_for }) =>
          this.feedRepo.nativeUpdate(
            { id, nextFetchAt: claimUntil },
            { nextFetchAt: new Date(Number(scheduled_for)) },
          ),
        ),
      ).catch((releaseError) => {
        this.logger.error('Could not release claimed feeds', releaseError);
      });
      throw error;
    }
  }

  @CreateRequestContext()
  async extractArticlesFromFeed(feedId: string, signal: AbortSignal) {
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
      feed.nextFetchAt = calculateNextFetchAt(
        feed.fetchIntervalMinutes,
        0,
        checkedAt,
      );
      await this.em.flush();
      return [];
    }

    if (feedXml.etag) {
      feed.etagHeader = feedXml.etag;
    }
    if (feedXml.lastModified) {
      feed.lastModifiedHeader = feedXml.lastModified;
    }

    const articles = parseArticlesFromXml(feedXml.text, null, feed.id);

    feed.lastChecked = new Date();

    const created = await this.persistArticles(articles, feed.id);

    // The feed fetched and parsed cleanly, so previous failures are stale.
    this.clearFeedErrors(feed);
    feed.nextFetchAt = calculateNextFetchAt(
      feed.fetchIntervalMinutes,
      0,
      feed.lastChecked,
    );
    await this.em.flush();

    return created;
  }

  private clearFeedErrors(feed: Feeds): void {
    feed.parsingErrorMessage = null;
    feed.parsingErrorCount = 0;
  }

  private async persistArticles(
    articles: Array<ParsedItem>,
    feedId: string,
  ): Promise<Array<Articles>> {
    const hashes = articles.map((a) => a.article.hash).filter(isPresent);
    const urls = articles.map((a) => a.article.url).filter(isPresent);

    const existing =
      hashes.length === 0 && urls.length === 0
        ? []
        : await this.articleRepo.find({
            feedId,
            $or: [
              ...(hashes.length > 0 ? [{ hash: { $in: hashes } }] : []),
              ...(urls.length > 0 ? [{ url: { $in: urls } }] : []),
            ],
          });

    const byHash = new Map(existing.map((a) => [a.hash, a]));
    const byUrl = new Map(
      existing.filter((a) => a.url !== null).map((a) => [a.url as string, a]),
    );

    const created: Array<Articles> = [];

    for (const item of articles) {
      const incoming = item.article;
      const existingArticle =
        byHash.get(incoming.hash) ??
        (incoming.url ? byUrl.get(incoming.url) : undefined);

      if (!existingArticle) {
        const cleaned = cleanRaw(incoming);
        const entity = this.articleRepo.create({
          ...incoming,
          rawContent: cleaned.rawContent,
          readableHtml: cleaned.htmlContent,
          readableText: cleaned.textContent,
          description: cleaned.cleanDescription,
          enclosuresCollection: item.enclosures,
        });
        created.push(entity);
        byHash.set(entity.hash, entity);
        if (entity.url) byUrl.set(entity.url, entity);
        continue;
      }

      if (articleChanged(existingArticle, incoming)) {
        const cleaned = cleanRaw(incoming);
        this.articleRepo.assign(
          existingArticle,
          pickBy(
            {
              title: incoming.title,
              url: incoming.url,
              rawContent: cleaned.rawContent,
              readableHtml: cleaned.htmlContent,
              readableText: cleaned.textContent,
              description: cleaned.cleanDescription,
              published: incoming.published,
              updated: incoming.updated,
              categories: incoming.categories ?? null,
              authors: incoming.authors ?? null,
              image: incoming.image,
              imageAlt: incoming.imageAlt,
              media: incoming.media ?? null,
              itunes: incoming.itunes ?? null,
              youtube: incoming.youtube ?? null,
            },
            (value) => value !== undefined,
          ),
        );
      }

      if (existingArticle.hash !== incoming.hash) {
        existingArticle.hash = incoming.hash;
        byHash.set(incoming.hash, existingArticle);
      }
    }

    try {
      await this.em.flush();
    } catch (err) {
      if (err instanceof UniqueConstraintViolationException) {
        // A concurrent job for the same feed won the race on one hash.
        // Fall back to per-article inserts so the rest of the batch survives.
        await this.persistIndividually(created);
      } else {
        throw err;
      }
    }

    return created;
  }

  private async persistIndividually(entities: Array<Articles>) {
    for (const entity of entities) {
      try {
        this.em.persist(entity);
        await this.em.flush();
      } catch (err) {
        if (err instanceof UniqueConstraintViolationException) {
          this.em.remove(entity);
        } else {
          throw err;
        }
      }
    }
  }

  @CreateRequestContext()
  async newFeed(
    nf: NewFeed,
    userId: string,
    signal: AbortSignal,
  ): Promise<FeedOut> {
    const user = await this.em.findOneOrFail(User, {
      id: userId,
    });

    const existing = await this.feedRepo.findOne({
      url: new URL(nf.url).toString(),
    });

    if (existing) {
      const existingSub = await this.subscriptionRepo.findOne({
        user,
        feed: existing,
      });

      if (existingSub) {
        throw new BadRequestException(
          'You are already subscribed to that feed',
        );
      }

      const newSub = this.subscriptionRepo.create({
        feed: existing,
        user,
      });
      await this.attachToFolder(newSub, nf.folderName, userId);
      await this.em.flush();

      return serializeFeed(newSub);
    }

    const {
      feed: parsedFeed,
      feedXmlText,
      etag,
      lastModified,
    } = await this.normalizeAndFetchFeed(nf.url, signal);

    const cats: string[] = parsedFeed.categories ?? [];

    const newFeed = this.feedRepo.create({
      ...parsedFeed,
      categories: cats,
      etagHeader: etag ?? null,
      lastModifiedHeader: lastModified ?? null,
      nextFetchAt: calculateNextFetchAt(
        DEFAULT_FETCH_INTERVAL_MINUTES,
        0,
        new Date(),
      ),
    });

    const newSub = this.subscriptionRepo.create({
      feed: newFeed,
      user,
    });
    await this.attachToFolder(newSub, nf.folderName, userId);

    await this.em.flush();

    try {
      const articles = parseArticlesFromXml(
        feedXmlText,
        newFeed.lastChecked,
        newFeed.id,
      );

      newFeed.lastChecked = new Date();

      await this.persistArticles(articles, newFeed.id);
    } catch (error) {
      this.logger.error(
        `Failed to import articles for feed ${newFeed.id}`,
        error,
      );
    }

    return serializeFeed(newSub);
  }

  private async attachToFolder(
    sub: Subscriptions,
    folderName: string | null | undefined,
    userId: string,
  ) {
    if (!folderName) return;

    let folder = await this.em.findOne(Folders, {
      name: folderName,
      userId,
    });

    if (!folder) {
      folder = this.em.create(Folders, {
        name: folderName,
        userId,
      });
    }

    sub.folderId = folder;
  }

  async deleteSubscription(feedId: string, userId: string) {
    await this.subscriptionRepo.nativeDelete({
      feed: feedId,
      user: userId,
    });
  }

  async getSubscriptions(
    userId: string,
    options?: { foldered?: boolean | undefined },
  ): Promise<Array<FeedOut>> {
    const folderFilter =
      options?.foldered === false
        ? { folderId: null }
        : options?.foldered === true
          ? { folderId: { $ne: null } }
          : {};

    const subs = await this.subscriptionRepo.find(
      {
        user: userId,
        ...folderFilter,
      },
      {
        populate: ['feed'],
      },
    );

    if (subs.length === 0) return [];

    const unreadByFeed = await this.getUnreadCounts(
      subs.map((s) => s.feed.id),
      userId,
    );

    return subs.map((sub) => ({
      ...serializeFeed(sub),
      unreadCount: unreadByFeed.get(sub.feed.id) ?? 0,
    }));
  }

  private async getUnreadCounts(
    feedIds: Array<string>,
    userId: string,
  ): Promise<Map<string, number>> {
    const rows = await this.em
      .createQueryBuilder(Articles, 'a')
      .select(['a.feedId as feedId'])
      .addSelect(raw('count(*)::int as unread'))
      .leftJoin('a.articleStates', 'uas', { 'uas.userId': userId })
      .where({
        'a.feedId': { $in: feedIds },
        $or: [{ 'uas.isRead': { $ne: true } }, { 'uas.articleId': null }],
      })
      .groupBy('a.feedId')
      .execute<Array<{ feedId: string; unread: number }>>('all');

    return new Map(rows.map((r) => [r.feedId, r.unread]));
  }

  async getSubscription(feedId: string, userId: string): Promise<FeedOut> {
    const sub = await this.subscriptionRepo.findOneOrFail(
      {
        user: userId,
        feed: feedId,
      },
      { populate: ['feed'] },
    );

    return serializeFeed(sub);
  }

  @CreateRequestContext()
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

  async updateFeed(
    feedId: string,
    userId: string,
    folderName: string | null,
  ): Promise<FeedOut> {
    const sub = await this.subscriptionRepo.findOneOrFail(
      {
        feed: feedId,
        user: userId,
      },
      { populate: ['feed'] },
    );

    if (folderName) {
      const folder = await this.em.findOne(Folders, {
        name: folderName,
        userId,
      });

      if (folder) {
        sub.folderId = folder;

        await this.em.flush();
      } else {
        const newFolder = this.em.create(Folders, {
          name: folderName,
          userId,
          subscriptionsCollection: [sub],
        });

        sub.folderId = newFolder;
        await this.em.flush();
      }
    } else {
      sub.folderId = null;
      await this.em.flush();
    }

    return serializeFeed(sub);
  }

  async normalizeAndFetchFeed(url: string, signal: AbortSignal) {
    const urlObj = new URL(url);

    const resp = await this.fetcher.safeFetch(urlObj.toString(), signal);

    const parsedFeed = parseFeed(resp.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    const feed = match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) =>
        parseAtomFeed(f, urlObj),
      )
      .with({ format: 'rss', feed: P.select() }, (f) => parseRssFeed(f, urlObj))
      .with({ format: 'json', feed: P.select() }, (f) =>
        parseJsonFeed(f, urlObj),
      )
      .with({ format: 'rdf', feed: P.select() }, (f) => parseRdfFeed(f, urlObj))
      .exhaustive();

    return {
      feed,
      feedXmlText: resp.text,
      etag: resp.etag,
      lastModified: resp.lastModified,
    };
  }

  @CreateRequestContext()
  async removeOrphanFeeds() {
    const orphanFeeds = await this.feedRepo.find(
      {
        subscriptions: { $none: {} },
      },
      {
        fields: ['id'],
      },
    );

    this.em.remove(orphanFeeds);
    await this.em.flush();
  }

  async importOpml(userId: string, opml: string) {
    const feeds = getFeedsFromOpml(opml)?.map((f) => ({
      name: `import:${f.url}`,
      data: {
        type: 'import' as const,
        url: f.url,
        folderName: f.folder,
        userId,
      },
    }));

    if (!isDefined(feeds) || feeds.length === 0) {
      throw new BadRequestException('Opml must contain at least one feed');
    }

    if (feeds.length > MAX_OPML_FEEDS) {
      throw new BadRequestException(
        `Opml cannot contain more than ${MAX_OPML_FEEDS} feeds`,
      );
    }

    await this.feedQueue.addBulk(feeds);
  }

  async buildOpml(userId: string) {
    const subs = await this.subscriptionRepo.find(
      {
        user: userId,
      },
      {
        populate: ['feed'],
      },
    );

    const rawSubs = subs.map((s) => ({
      title: s.feed.title,
      url: s.feed.url,
    }));
    const opml = createOpml(rawSubs);

    const s = new Readable({
      read() {
        this.push(opml);
        this.push(null);
      },
    });
    return s;
  }
}

function sameDate(
  a: Date | null | undefined,
  b: Date | null | undefined,
): boolean {
  return (a?.getTime() ?? null) === (b?.getTime() ?? null);
}

function articleChanged(
  existing: Articles,
  incoming: ParsedItem['article'],
): boolean {
  return (
    existing.title !== (incoming.title ?? null) ||
    existing.url !== (incoming.url ?? null) ||
    !sameDate(existing.published, incoming.published) ||
    !sameDate(existing.updated, incoming.updated)
  );
}

function parseAtomFeed(feed: AtomFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title?.value || url.toString(),
    subtitle: feed.subtitle?.value,
    url: url.toString(),
    siteUrl: feed.links?.at(0)?.href || url.origin,
    lastChecked: subMonths(new Date(), 3),
    updated: feed.updated,
    categories: feed.categories?.map((c) => c.label).filter(isDefined) || [],
    itunes: feed.itunes,
    youtube: feed.yt,
    favicon: feed.icon,
  };
}
function parseRssFeed(feed: RssFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.link || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: feed.categories?.map((c) => c.name).filter(isPresent) || [],
    itunes: feed.itunes,
    youtube: null,
  };
}
function parseJsonFeed(feed: JsonFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.home_page_url || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: [],
    favicon: feed.icon,
    itunes: null,
    youtube: null,
  };
}
function parseRdfFeed(feed: RdfFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.link || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: [],
    itunes: null,
    youtube: null,
  };
}
