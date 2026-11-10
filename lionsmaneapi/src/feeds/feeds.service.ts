import { Readable } from 'node:stream';

import {
  EntityRepository,
  Loaded,
  raw,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { subMonths } from 'date-fns';
import { AtomFeed, JsonFeed, parseFeed, RdfFeed, RssFeed } from 'feedsmith';
import pMap from 'p-map';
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
import { FeedJob } from './feeds.consumer.js';
import {
  cleanRaw,
  createOpml,
  getFeedsFromOpml,
  ParsedItem,
  parseArticlesAtom,
  parseArticlesJson,
  parseArticlesRdf,
  parseArticlesRss,
  serializeFeed,
} from './feeds.utils.js';

@Injectable()
export class FeedsService {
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
      feed.lastChecked = new Date();
      await this.em.flush();
      return [];
    }

    const feedEtag = feedXml.etag;
    const feedLastModified = feedXml.lastModified;

    if (feedEtag) {
      feed.etagHeader = feedEtag;
    }
    if (feedLastModified) {
      feed.lastModifiedHeader = feedLastModified;
    }

    const parsedFeed = parseFeed(feedXml.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    const articles = match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) =>
        f.entries
          ? parseArticlesAtom(f.entries, feed.lastChecked, feed.id)
          : [],
      )
      .with({ format: 'rss', feed: P.select() }, (f) =>
        f.items ? parseArticlesRss(f.items, feed.lastChecked, feed.id) : [],
      )
      .with({ format: 'json', feed: P.select() }, (f) =>
        f.items ? parseArticlesJson(f.items, feed.lastChecked, feed.id) : [],
      )
      .with({ format: 'rdf', feed: P.select() }, (f) =>
        f.items ? parseArticlesRdf(f.items, feed.lastChecked, feed.id) : [],
      )
      .exhaustive();

    const artEntities: Array<Articles> = [];

    const newArticles = await this.filterExisting(articles, feed.id);

    for (const art of newArticles) {
      const cleanedArt = cleanRaw(art.article);

      const a = this.articleRepo.create({
        ...art.article,
        rawContent: cleanedArt.rawContent,
        readableHtml: cleanedArt.htmlContent,
        readableText: cleanedArt.textContent,
        description: cleanedArt.cleanDescription,
        enclosuresCollection: art.enclosures,
      });
      artEntities.push(a);
    }

    feed.lastChecked = new Date();

    try {
      await this.em.flush();
    } catch (err) {
      if (err instanceof UniqueConstraintViolationException) {
        // A concurrent job for the same feed won the race on one hash.
        // Fall back to per-article inserts so the rest of the batch survives.
        await this.persistIndividually(artEntities);
      } else {
        throw err;
      }
    }

    return artEntities;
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

  private async filterExisting(
    articles: Array<ParsedItem>,
    feedId: string,
  ): Promise<Array<ParsedItem>> {
    const hashes = articles.map((a) => a.article.hash).filter(isPresent);
    if (hashes.length === 0) return [];

    const existing = await this.articleRepo.find({
      feedId,
      hash: { $in: hashes },
    });
    const existingHashes = new Set(existing.map((a) => a.hash));

    return articles.filter(
      (a) => a.article.hash && !existingHashes.has(a.article.hash),
    );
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
    }

    if (!existing) {
      const parsedFeed = await this.normalizeAndFetchFeed(nf.url, signal);

      const cats: string[] = parsedFeed.categories ?? [];

      const newFeed = this.feedRepo.create({
        ...parsedFeed,
        categories: cats,
        itunes: null,
        youtube: null,
      });

      const newSub = this.subscriptionRepo.create({
        feed: newFeed,
        user,
      });
      await this.em.flush();

      if (nf.folderName) {
        const folder = await this.em.findOne(Folders, {
          name: nf.folderName,
          userId,
        });

        if (!folder) {
          this.em.create(Folders, {
            name: nf.folderName,
            userId,
            subscriptionsCollection: [newSub],
          });
          await this.em.flush();
        } else {
          folder.subscriptionsCollection.add(newSub);
          await this.em.flush();
        }
      }

      await this.feedQueue.upsertJobScheduler(
        `periodic:${newFeed.id}`,
        {
          pattern: '*/45 * * * *',
          immediately: true,
        },
        {
          data: {
            type: 'fetch',
            feedId: newFeed.id,
          },
        },
      );

      return serializeFeed(newSub);
    } else {
      const newSub = this.subscriptionRepo.create({
        feed: existing,
        user,
      });
      await this.em.flush();

      if (nf.folderName) {
        const folder = await this.em.findOne(Folders, {
          name: nf.folderName,
          userId,
        });

        if (!folder) {
          this.em.create(Folders, {
            name: nf.folderName,
            userId,
            subscriptionsCollection: [newSub],
          });
          await this.em.flush();
        } else {
          folder.subscriptionsCollection.add(newSub);
          await this.em.flush();
        }
      }

      return serializeFeed(newSub);
    }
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

    return {
      ...sub.feed,
      lastChecked: sub.feed.lastChecked.toISOString(),
      updated: sub.feed.updated?.toISOString(),
    };
  }

  async normalizeAndFetchFeed(url: string, signal: AbortSignal) {
    const urlObj = new URL(url);

    const resp = await this.fetcher.safeFetch(urlObj.toString(), signal);

    const parsedFeed = parseFeed(resp.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    return match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) =>
        parseAtomFeed(f, urlObj),
      )
      .with({ format: 'rss', feed: P.select() }, (f) => parseRssFeed(f, urlObj))
      .with({ format: 'json', feed: P.select() }, (f) =>
        parseJsonFeed(f, urlObj),
      )
      .with({ format: 'rdf', feed: P.select() }, (f) => parseRdfFeed(f, urlObj))
      .exhaustive();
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

    const mapper = async (f: Loaded<Feeds, never, 'id', never>) => {
      await this.feedQueue.removeJobScheduler(`periodic:${f.id}`);
      this.em.remove(f);
    };
    await pMap(orphanFeeds, mapper, {
      concurrency: 5,
    });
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
  };
}
function parseRdfFeed(feed: RdfFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    siteUrl: feed.link || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: [],
  };
}
