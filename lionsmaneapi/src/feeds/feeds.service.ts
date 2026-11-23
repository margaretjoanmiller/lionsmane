import { Readable } from 'node:stream';

import {
  EntityRepository,
  LockMode,
  type RequiredEntityData,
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
import { chunk, pickBy } from 'remeda';
import { isDefined, isPresent } from 'ts-extras';
import { match, P } from 'ts-pattern';
import { Articles } from '../entities/Articles.js';
import { User } from '../entities/auth/user.js';
import { Enclosures } from '../entities/Enclosures.js';
import { Feeds } from '../entities/Feeds.js';
import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FeedJob } from '../feedsworker/feeds.consumer.js';
import { FetcherService } from '../fetcher/fetcher.service.js';
import { FeedOut } from './dto/feedOut.zod.js';
import { type NewFeed } from './dto/newFeed.zod.js';
import {
  calculateNextFetchAt,
  DEFAULT_FETCH_INTERVAL_MINUTES,
  permanentFailureFetchAt,
} from './feed-cadence.js';
import {
  cleanRaw,
  createOpml,
  getFeedsFromOpml,
  MAX_OPML_FEEDS,
  ParsedEnclosure,
  ParsedItem,
  parseArticlesFromXml,
  serializeFeed,
} from './feeds.utils.js';

const DISPATCH_BATCH_SIZE = 100;
const DISPATCH_MAX_BATCHES = 5;
const DISPATCH_BACKLOG_LIMIT = 1_000;
const FEED_CLAIM_LEASE_MS = 15 * 60_000;
const ARTICLE_INSERT_BATCH_SIZE = 500;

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
    let dispatched = 0;

    for (let batch = 0; batch < DISPATCH_MAX_BATCHES; batch += 1) {
      // Jobs that wait longer than the claim lease would let a later tick
      // claim the same feeds again, so stop once the queue is backed up.
      if (batch > 0 && (await this.queueBacklog()) >= DISPATCH_BACKLOG_LIMIT) {
        break;
      }

      const claimed = await this.claimDueFeeds(now, claimUntil);
      if (claimed.length === 0) break;

      try {
        await this.feedQueue.addBulk(
          claimed.map(({ id, scheduledFor }) => ({
            name: 'fetch',
            data: { type: 'fetch', feedId: id },
            opts: {
              jobId: `fetch-${id}-${scheduledFor}`,
              attempts: 1,
            },
          })),
        );
      } catch (error) {
        await this.releaseClaims(claimUntil, claimed).catch((releaseError) => {
          this.logger.error('Could not release claimed feeds', releaseError);
        });
        throw error;
      }

      dispatched += claimed.length;
      if (claimed.length < DISPATCH_BATCH_SIZE) break;
    }

    return dispatched;
  }

  private async claimDueFeeds(
    now: Date,
    claimUntil: Date,
  ): Promise<Array<ClaimedFeed>> {
    return await this.em.transactional(async (em) => {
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

      if (dueFeeds.length === 0) return [];

      await em.nativeUpdate(
        Feeds,
        { id: { $in: dueFeeds.map(({ id }) => id) } },
        { nextFetchAt: claimUntil },
      );

      return dueFeeds.map(({ id, nextFetchAt }) => ({
        id,
        scheduledFor: nextFetchAt.getTime(),
      }));
    });
  }

  private async releaseClaims(
    claimUntil: Date,
    claims: Array<ClaimedFeed>,
  ): Promise<void> {
    if (claims.length === 0) return;

    const values = claims.map(() => '(?::uuid, ?::timestamp)').join(', ');
    const params = claims.flatMap(({ id, scheduledFor }) => [
      id,
      new Date(scheduledFor),
    ]);

    await this.em.getConnection().execute(
      `update "feeds" as f
          set "next_fetch_at" = v."next_fetch_at"
         from (values ${values}) as v("id", "next_fetch_at")
        where f."id" = v."id"
          and f."next_fetch_at" = ?::timestamp`,
      [...params, claimUntil],
    );
  }

  private async queueBacklog(): Promise<number> {
    const counts = await this.feedQueue.getJobCounts(
      'waiting',
      'active',
      'delayed',
    );
    return Object.values(counts).reduce((sum, count) => sum + (count ?? 0), 0);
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
      return;
    }

    if (feedXml.etag) {
      feed.etagHeader = feedXml.etag;
    }
    if (feedXml.lastModified) {
      feed.lastModifiedHeader = feedXml.lastModified;
    }

    const articles = parseArticlesFromXml(feedXml.text, null, feed.id);

    feed.lastChecked = new Date();

    await this.persistArticles(articles, feed.id);
    // The feed fetched and parsed cleanly, so previous failures are stale.
    this.clearFeedErrors(feed);
    feed.nextFetchAt = calculateNextFetchAt(
      feed.fetchIntervalMinutes,
      0,
      feed.lastChecked,
    );
    await this.em.flush();
  }

  private clearFeedErrors(feed: Feeds): void {
    feed.parsingErrorMessage = null;
    feed.parsingErrorCount = 0;
  }

  private async persistArticles(
    articles: Array<ParsedItem>,
    feedId: string,
  ): Promise<void> {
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

    const pending: Array<PendingArticle> = [];
    const pendingByHash = new Map<string, PendingArticle>();
    const pendingByUrl = new Map<string, PendingArticle>();

    for (const item of articles) {
      const incoming = item.article;
      const existingArticle =
        byHash.get(incoming.hash) ??
        (incoming.url ? byUrl.get(incoming.url) : undefined);

      if (existingArticle) {
        if (articleChanged(existingArticle, incoming)) {
          this.articleRepo.assign(existingArticle, articleChanges(incoming));
        }

        if (existingArticle.hash !== incoming.hash) {
          existingArticle.hash = incoming.hash;
          byHash.set(incoming.hash, existingArticle);
        }
        continue;
      }

      const pendingArticle =
        pendingByHash.get(incoming.hash) ??
        (incoming.url ? pendingByUrl.get(incoming.url) : undefined);

      if (pendingArticle) {
        if (pendingArticleChanged(pendingArticle.row, incoming)) {
          Object.assign(pendingArticle.row, articleChanges(incoming));
        }

        if (pendingArticle.row.hash !== incoming.hash) {
          pendingArticle.row.hash = incoming.hash;
          pendingByHash.set(incoming.hash, pendingArticle);
        }
        continue;
      }

      const cleaned = cleanRaw(incoming);
      const row: RequiredEntityData<Articles> = {
        feedId,
        hash: incoming.hash,
        title: incoming.title ?? null,
        url: incoming.url ?? null,
        description: cleaned.cleanDescription,
        rawContent: cleaned.rawContent,
        readableHtml: cleaned.htmlContent,
        readableText: cleaned.textContent,
        fullArticleHtml: incoming.fullArticleHtml ?? null,
        fullArticleText: incoming.fullArticleText ?? null,
        published: incoming.published ?? null,
        updated: incoming.updated ?? null,
        categories: incoming.categories ?? null,
        authors: incoming.authors ?? null,
        image: incoming.image ?? null,
        imageAlt: incoming.imageAlt ?? null,
        media: incoming.media ?? null,
        itunes: incoming.itunes ?? null,
        youtube: incoming.youtube ?? null,
      };

      const entry: PendingArticle = { row, enclosures: item.enclosures };
      pending.push(entry);
      pendingByHash.set(incoming.hash, entry);
      if (incoming.url) pendingByUrl.set(incoming.url, entry);
    }

    for (const batch of chunk(pending, ARTICLE_INSERT_BATCH_SIZE)) {
      await this.insertNewArticles(batch);
    }

    await this.em.flush();
  }

  private async insertNewArticles(
    articles: Array<PendingArticle>,
  ): Promise<void> {
    if (articles.some((a) => a.enclosures.length > 0)) {
      await this.em.transactional((em) => this.insertArticles(em, articles));
      return;
    }

    await this.insertArticles(this.em, articles);
  }

  private async insertArticles(
    em: EntityManager,
    articles: Array<PendingArticle>,
  ): Promise<void> {
    const inserted = await em
      .createQueryBuilder(Articles)
      .insert(articles.map((a) => a.row))
      .onConflict(['hash', 'feedId'])
      .ignore()
      .returning(['id', 'hash'])
      .execute('run');

    const idByHash = new Map<string, string>();
    for (const row of inserted.rows ?? []) {
      idByHash.set(row.hash as string, row.id as string);
    }

    const enclosures: Array<RequiredEntityData<Enclosures>> = articles.flatMap(
      ({ row, enclosures: items }) => {
        const articleId = idByHash.get(row.hash as string);
        if (!articleId) return [];

        return items.map((enclosure) => ({
          article: articleId,
          url: enclosure.url,
          size: enclosure.size ?? null,
          mimeType: enclosure.mimeType ?? null,
        }));
      },
    );

    if (enclosures.length > 0) {
      await em.insertMany(Enclosures, enclosures);
    }
  }

  @CreateRequestContext()
  async newFeed(
    nf: NewFeed,
    userId: string,
    signal: AbortSignal,
    options: { allowExistingSubscription?: boolean } = {},
  ): Promise<FeedOut> {
    const user = await this.em.findOneOrFail(User, {
      id: userId,
    });

    const normalizedUrl = new URL(nf.url).toString();
    const existing = await this.feedRepo.findOne({
      url: normalizedUrl,
    });

    if (existing) {
      return await this.subscribeUserToFeed(
        existing,
        user,
        nf.folderName,
        options,
      );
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

    try {
      await this.em.flush();
    } catch (error) {
      if (!(error instanceof UniqueConstraintViolationException)) {
        throw error;
      }

      this.em.remove(newFeed);
      const concurrentFeed = await this.feedRepo.findOneOrFail({
        url: parsedFeed.url,
      });
      return await this.subscribeUserToFeed(
        concurrentFeed,
        user,
        nf.folderName,
        options,
      );
    }

    const newSub = await this.subscribeUserToFeed(
      newFeed,
      user,
      nf.folderName,
      options,
    );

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

    return newSub;
  }

  private async subscribeUserToFeed(
    feed: Feeds,
    user: User,
    folderName: string | null | undefined,
    options: { allowExistingSubscription?: boolean } = {},
  ): Promise<FeedOut> {
    const existingSub = await this.subscriptionRepo.findOne(
      {
        user,
        feed,
      },
      { populate: ['feed'] },
    );

    if (existingSub) {
      if (options.allowExistingSubscription) {
        if (folderName && !existingSub.folderId) {
          await this.attachToFolder(existingSub, folderName, user.id);
          await this.em.flush();
        }
        return serializeFeed(existingSub);
      }

      throw new BadRequestException('You are already subscribed to that feed');
    }

    const newSub = this.subscriptionRepo.create({
      feed,
      user,
    });
    await this.attachToFolder(newSub, folderName, user.id);

    try {
      await this.em.flush();
    } catch (error) {
      if (
        options.allowExistingSubscription &&
        error instanceof UniqueConstraintViolationException
      ) {
        this.em.remove(newSub);
        const concurrentSub = await this.subscriptionRepo.findOneOrFail(
          { user, feed },
          { populate: ['feed'] },
        );
        return serializeFeed(concurrentSub);
      }
      throw error;
    }

    return serializeFeed(newSub);
  }

  private async attachToFolder(
    sub: Subscriptions,
    folderName: string | null | undefined,
    userId: string,
  ) {
    if (!folderName) return;

    const folder = await this.em.upsert(
      Folders,
      {
        name: folderName,
        userId,
      },
      {
        onConflictFields: ['name', 'userId'],
        onConflictAction: 'ignore',
      },
    );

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
      await this.attachToFolder(sub, folderName, userId);
    } else {
      sub.folderId = null;
    }

    await this.em.flush();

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

interface PendingArticle {
  row: RequiredEntityData<Articles>;
  enclosures: Array<ParsedEnclosure>;
}

interface ClaimedFeed {
  id: string;
  /** The pre-claim nextFetchAt: restores exactly, and keys the job id. */
  scheduledFor: number;
}

function articleChanges(incoming: ParsedItem['article']) {
  const cleaned = cleanRaw(incoming);

  return pickBy(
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
  );
}

function pendingArticleChanged(
  row: RequiredEntityData<Articles>,
  incoming: ParsedItem['article'],
): boolean {
  return (
    row.title !== (incoming.title ?? null) ||
    row.url !== (incoming.url ?? null) ||
    !sameDate(row.published as Date | null | undefined, incoming.published) ||
    !sameDate(row.updated as Date | null | undefined, incoming.updated)
  );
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
