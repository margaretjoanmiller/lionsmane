import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';
import { InternalServerErrorException } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { subMonths } from 'date-fns';
import { and } from 'drizzle-orm';
import { eq } from 'drizzle-orm';
import { inArray } from 'drizzle-orm';
import { parseFeed } from 'feedsmith';
import { AtomFeed } from 'feedsmith';
import { RssFeed } from 'feedsmith';
import { JsonFeed } from 'feedsmith';
import { RdfFeed } from 'feedsmith';
import { isDefined } from 'ts-extras';
import { isPresent } from 'ts-extras';
import { match } from 'ts-pattern';
import { P } from 'ts-pattern';

import { type DB } from '../db.js';
import { InjectDb } from '../db/db.provider.js';
import { articles, enclosures, feeds, folders, subscriptions } from '../drizzle/schema.js';
import { FetcherService } from '../fetcher/fetcher.service.js';
import { FeedOut } from './dto/feedOut.zod.js';
import { NewFeed } from './dto/newFeed.zod.js';
import { FeedJob } from './feeds.consumer.js';
import {
  assignFolderToSubscription,
  cleanRaw,
  parseArticlesAtom,
  parseArticlesJson,
  parseArticlesRdf,
  parseArticlesRss,
  ParsedItem,
  serializeFeed,
} from './feeds.utils.js';

@Injectable()
export class FeedsService {
  constructor(
    @InjectDb() private readonly db: DB,
    @InjectQueue('feeds') private feedQueue: Queue<FeedJob>,
    private readonly fetcher: FetcherService,
  ) {}

  private readonly logger = new Logger(FeedsService.name);

  async extractArticlesFromFeed(feedId: string, controller: AbortController) {
    const feed = await this.db.query.feeds.findFirst({
      where: {
        id: feedId,
      },
    });
    if (!feed) {
      throw new NotFoundException('Feed not found');
    }

    const feedXml = await this.fetcher.safeFetch(
      feed.url,
      controller,
      feed.etag_header,
      feed.last_modified_header,
    );

    if (feedXml.text === 'Not-Modified') {
      await this.db.update(feeds).set({ lastChecked: new Date() }).where(eq(feeds.id, feedId));
      return [];
    }

    const feedEtag = feedXml.etag;
    const feedLastModified = feedXml.lastModified;

    const parsedFeed = parseFeed(feedXml.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    const arts = match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) =>
        f.entries ? parseArticlesAtom(f.entries, feed.lastChecked, feed.id) : [],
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

    const artEntities: Array<typeof articles.$inferSelect> = [];

    const newArticles = await this.filterExisting(arts, feed.id);

    for (const art of newArticles) {
      const cleanedArt = cleanRaw(art.article);

      // onConflictDoNothing guards against duplicate hashes, both within this
      // batch (a feed repeating an item) and against concurrent inserts.
      const [a] = await this.db
        .insert(articles)
        .values({
          ...art.article,
          readableHtml: cleanedArt.htmlContent,
          readableText: cleanedArt.textContent,
          description: cleanedArt.cleanDescription,
        })
        .onConflictDoNothing({ target: articles.hash })
        .returning();

      if (!a) {
        continue;
      }
      const en = art.enclosures.map((e) => ({ ...e, entryId: a.minifluxId }));
      if (en.length > 0) await this.db.insert(enclosures).values(en);
      artEntities.push(a);
    }

    await this.db
      .update(feeds)
      .set({
        lastChecked: new Date(),
        ...(feedEtag ? { etag_header: feedEtag } : {}),
        ...(feedLastModified ? { last_modified_header: feedLastModified } : {}),
      })
      .where(eq(feeds.id, feedId));

    return artEntities;
  }

  private async filterExisting(
    arts: Array<ParsedItem>,
    feedId: string,
  ): Promise<Array<ParsedItem>> {
    const hashes = arts.map((a) => a.article.hash).filter(isPresent);
    if (hashes.length === 0) return [];

    const existing = await this.db
      .select({ hash: articles.hash })
      .from(articles)
      .where(and(eq(articles.feedId, feedId), inArray(articles.hash, hashes)));

    const existingHashes = new Set(existing.map((e) => e.hash));
    const seenInBatch = new Set<string>();

    return arts.filter((a) => {
      const hash = a.article.hash;
      if (!hash || existingHashes.has(hash) || seenInBatch.has(hash)) return false;
      seenInBatch.add(hash);
      return true;
    });
  }

  async newFeed(nf: NewFeed, userId: string): Promise<FeedOut> {
    const feedUrl = new URL(nf.url).toString();

    const existing = await this.db.query.feeds.findFirst({
      where: {
        url: feedUrl,
      },
    });

    if (existing) {
      const existingSub = await this.db.query.subscriptions.findFirst({
        where: {
          userId,
          feedId: existing.id,
        },
      });

      if (existingSub) {
        throw new BadRequestException('You are already subscribed to that feed');
      }
    }

    const parsedFeed = existing ? null : await this.normalizeAndFetchFeed(feedUrl);

    const { feed, created } = await this.db.transaction(async (tx) => {
      let feed = existing;

      if (!feed) {
        // Another request may have inserted the same feed URL between the check
        // above and this transaction.
        const [inserted] = await tx
          .insert(feeds)
          .values(parsedFeed!)
          .onConflictDoNothing({ target: feeds.url })
          .returning();

        feed =
          inserted ??
          (await tx.query.feeds.findFirst({
            where: { url: feedUrl },
          }));

        if (!feed) {
          throw new InternalServerErrorException('Failed to create feed');
        }
      }

      await tx
        .insert(subscriptions)
        .values({
          feedId: feed.id,
          userId,
        })
        .onConflictDoNothing({ target: [subscriptions.userId, subscriptions.feedId] });

      if (nf.folderName) {
        await assignFolderToSubscription(tx, feed.id, userId, nf.folderName);
      }

      return { feed, created: !existing };
    });

    // Enqueue only after the transaction has committed so the worker never
    // looks up a feed that doesn't exist yet.
    if (created) {
      this.logger.log('Created!');
      await this.feedQueue.add(
        `initial${feed.id}`,
        {
          type: 'fetch',
          feedId: feed.id,
        },
        {
          jobId: `initial${feed.id}`,
        },
      );
    }

    return serializeFeed(feed);
  }

  async deleteSubscription(feedId: string, userId: string) {
    await this.db
      .delete(subscriptions)
      .where(and(eq(subscriptions.feedId, feedId), eq(subscriptions.userId, userId)));
  }

  async getSubscriptions(userId: string, options?: { foldered: boolean | undefined }) {
    if (options?.foldered === true) {
      this.logger.log('Foldered');
      const subs = await this.db.query.subscriptions.findMany({
        where: {
          userId,
          folderId: {
            isNotNull: true,
          },
        },
        with: {
          feed: true,
        },
      });
      return subs.map((sub) => serializeFeed(sub.feed!));
    } else if (options?.foldered === false) {
      this.logger.log('Un-Foldered');
      const subs = await this.db.query.subscriptions.findMany({
        where: {
          userId,
          folderId: {
            isNull: true,
          },
        },
        with: {
          feed: true,
        },
      });
      return subs.map((sub) => serializeFeed(sub.feed!));
    } else {
      this.logger.log('default');
      const subs = await this.db.query.subscriptions.findMany({
        where: {
          userId,
        },
        with: {
          feed: true,
        },
      });
      return subs.map((sub) => serializeFeed(sub.feed!));
    }
  }

  async getSubscription(feedId: string, userId: string): Promise<FeedOut> {
    const sub = await this.db.query.subscriptions.findFirst({
      where: {
        feedId,
        userId,
      },
      with: {
        feed: true,
      },
    });
    if (!sub) {
      throw new NotFoundException('Subscription not found');
    }

    return serializeFeed(sub.feed!);
  }

  async updateFeed(feedId: string, userId: string, folderName: string | null) {
    const sub = await this.db.query.subscriptions.findFirst({
      where: {
        feedId,
        userId,
      },
      with: {
        feed: true,
      },
    });
    if (!sub) {
      throw new NotFoundException('Subscription not found');
    }

    if (folderName) {
      const folder = await this.db.query.folders.findFirst({
        where: {
          name: folderName,
          userId,
        },
      });

      if (folder) {
        await this.db
          .update(subscriptions)
          .set({
            folderId: folder.id,
          })
          .where(eq(subscriptions.id, sub.id));
      } else {
        const [newFolder] = await this.db
          .insert(folders)
          .values({
            name: folderName,
            userId,
          })
          .returning();

        if (!newFolder) {
          throw new Error('Failed to create folder');
        }
        await this.db
          .update(subscriptions)
          .set({
            folderId: newFolder.id,
          })
          .where(eq(subscriptions.id, sub.id));
      }
    } else {
      await this.db
        .update(subscriptions)
        .set({
          folderId: null,
        })
        .where(eq(subscriptions.id, sub.id));
    }
    return sub.feed;
  }

  async normalizeAndFetchFeed(url: string): Promise<typeof feeds.$inferInsert> {
    const urlObj = new URL(url);

    const controller = new AbortController();

    const resp = await this.fetcher.safeFetch(urlObj.toString(), controller);

    const parsedFeed = parseFeed(resp.text, {
      parseDateFn: (raw) => new Date(raw),
    });

    return match(parsedFeed)
      .with({ format: 'atom', feed: P.select() }, (f) => parseAtomFeed(f, urlObj))
      .with({ format: 'rss', feed: P.select() }, (f) => parseRssFeed(f, urlObj))
      .with({ format: 'json', feed: P.select() }, (f) => parseJsonFeed(f, urlObj))
      .with({ format: 'rdf', feed: P.select() }, (f) => parseRdfFeed(f, urlObj))
      .exhaustive();
  }
}

function parseAtomFeed(feed: AtomFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title?.value || url.toString(),
    subtitle: feed.subtitle?.value,
    url: url.toString(),
    site_url: feed.links?.at(0)?.href || url.origin,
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
    site_url: feed.link || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: feed.categories?.map((c) => c.name).filter(isPresent) || [],
    itunes: feed.itunes,
  };
}
function parseJsonFeed(feed: JsonFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    site_url: feed.home_page_url || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: [],
    favicon: feed.icon,
  };
}
function parseRdfFeed(feed: RdfFeed.Feed<Date>, url: URL) {
  return {
    title: feed.title || url.toString(),
    url: url.toString(),
    site_url: feed.link || url.origin,
    lastChecked: subMonths(new Date(), 3),
    categories: [],
  };
}
