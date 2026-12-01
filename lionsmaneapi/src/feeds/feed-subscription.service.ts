import { Readable } from 'node:stream';

import {
  EntityRepository,
  type FilterQuery,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { isDefined } from 'ts-extras';
import { User } from '../entities/auth/user.js';
import { Feeds } from '../entities/Feeds.js';
import { FeedUnreadCounts } from '../entities/FeedUnreadCounts.js';
import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import type { FeedJob } from '../feedsworker/feeds.consumer.js';
import { FeedCountersOut } from './dto/feedCounters.zod.js';
import { type FeedOut, type InitialImportStatus } from './dto/feedOut.zod.js';
import { type NewFeed } from './dto/newFeed.zod.js';
import {
  calculateNextFetchAt,
  DEFAULT_FETCH_INTERVAL_MINUTES,
} from './feed-cadence.js';
import { FeedIngestionService } from './feed-ingest.service.js';
import {
  createOpml,
  getFeedsFromOpml,
  MAX_OPML_FEEDS,
  serializeFeed,
} from './feeds.utils.js';

@Injectable()
export class FeedSubscriptionService {
  constructor(
    @InjectRepository(Feeds)
    private readonly feedRepo: EntityRepository<Feeds>,
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    private readonly em: EntityManager,
    @InjectQueue('feeds') private readonly feedQueue: Queue<FeedJob>,
    private readonly ingestion: FeedIngestionService,
  ) {}

  private readonly logger = new Logger(FeedSubscriptionService.name);

  @CreateRequestContext()
  async subscribe(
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
      return withInitialImport(
        await this.subscribeUserToFeed(existing, user, nf.folderName, options),
        'skipped',
      );
    }

    const snapshot = await this.ingestion.fetchSnapshot(normalizedUrl, signal);

    const checkedAt = new Date();
    const newFeed = this.feedRepo.create({
      ...snapshot.feed,
      lastChecked: checkedAt,
      categories: snapshot.feed.categories ?? [],
      etagHeader: snapshot.etag,
      lastModifiedHeader: snapshot.lastModified,
      nextFetchAt: calculateNextFetchAt(
        DEFAULT_FETCH_INTERVAL_MINUTES,
        0,
        checkedAt,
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
        url: snapshot.feed.url,
      });
      return withInitialImport(
        await this.subscribeUserToFeed(
          concurrentFeed,
          user,
          nf.folderName,
          options,
        ),
        'skipped',
      );
    }

    const newSub = await this.subscribeUserToFeed(
      newFeed,
      user,
      nf.folderName,
      options,
    );

    try {
      await this.ingestion.importInitialArticles(newFeed.id, snapshot);
      return withInitialImport(newSub, 'completed');
    } catch (error) {
      this.logger.error(
        `Failed to import articles for feed ${newFeed.id}`,
        error,
      );
      return withInitialImport(newSub, 'failed');
    }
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
        if (folderName && !existingSub.folder) {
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
        user: userId,
      },
      {
        onConflictFields: ['name', 'user'],
        onConflictAction: 'ignore',
      },
    );

    sub.folder = folder;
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
    let folderFilter: FilterQuery<Subscriptions> = {};
    if (options?.foldered === false) {
      folderFilter = { folder: null };
    } else if (options?.foldered === true) {
      folderFilter = { folder: { $ne: null } };
    } else {
      folderFilter = {};
    }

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

    return subs.map((sub) => serializeFeed(sub));
  }

  async unreadsOut(userId: string): Promise<FeedCountersOut> {
    const feedIds = (
      await this.subscriptionRepo.findAll({
        where: { user: userId },
        fields: ['feed'],
      })
    ).map((subscription) => subscription.feed.id);

    const unreadByFeed = await this.getUnreadCounts(feedIds, userId);

    return {
      unreads: Object.fromEntries(
        feedIds.map(
          (feedId) => [feedId, unreadByFeed.get(feedId) ?? 0] as const,
        ),
      ),
    };
  }

  private async getUnreadCounts(
    feedIds: Array<string>,
    userId: string,
  ): Promise<Map<string, number>> {
    const rows = await this.em.find(FeedUnreadCounts, {
      user: userId,
      feed: { $in: feedIds },
    });

    return new Map(rows.map((r) => [r.feed, r.unreadCount]));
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
      await this.attachToFolder(sub, folderName, userId);
    } else {
      sub.folder = null;
    }

    await this.em.flush();

    return serializeFeed(sub);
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

    const stream = new Readable({
      read() {
        this.push(opml);
        this.push(null);
      },
    });
    return stream;
  }
}

function withInitialImport(
  feed: FeedOut,
  status: InitialImportStatus,
): FeedOut {
  return { ...feed, initialImportStatus: status };
}
