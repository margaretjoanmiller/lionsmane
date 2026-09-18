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
import { parseFeed } from 'feedsmith';
import { AtomFeed } from 'feedsmith';
import { RssFeed } from 'feedsmith';
import { JsonFeed } from 'feedsmith';
import { RdfFeed } from 'feedsmith';
import { isDefined } from 'ts-extras';
import { isPresent } from 'ts-extras';
import { match } from 'ts-pattern';
import { P } from 'ts-pattern';

import { DbTx, type DB } from '../db.js';
import { InjectDb } from '../db/db.provider.js';
import { feeds, folders, subscriptions } from '../drizzle/schema.js';
import { FetcherService } from '../fetcher/fetcher.service.js';
import { FeedOut } from './dto/feedOut.zod.js';
import { NewFeed } from './dto/newFeed.zod.js';
import { FeedJob } from './feeds.consumer.js';

function serializeFeed(feed: typeof feeds.$inferSelect): FeedOut {
  return {
    ...feed,
    lastChecked: feed.lastChecked.toISOString(),
    updated: feed.updated?.toISOString(),
  };
}
async function assignFolderToSubscription(
  tx: DbTx,
  feedId: string,
  userId: string,
  folderName: string,
): Promise<void> {
  const folder =
    (await tx.query.folders.findFirst({
      where: {
        name: folderName,
        userId,
      },
    })) ??
    (
      await tx
        .insert(folders)
        .values({
          name: folderName,
          userId,
        })
        .returning()
    ).at(0);

  if (!folder) {
    throw new Error('Failed to create folder');
  }

  await tx
    .update(subscriptions)
    .set({
      folderId: folder.id,
    })
    .where(and(eq(subscriptions.feedId, feedId), eq(subscriptions.userId, userId)));
}
@Injectable()
export class FeedsService {
  constructor(
    @InjectDb() private readonly db: DB,
    @InjectQueue('feeds') private feedQueue: Queue<FeedJob>,
    private readonly fetcher: FetcherService,
  ) {}

  private readonly logger = new Logger(FeedsService.name);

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
