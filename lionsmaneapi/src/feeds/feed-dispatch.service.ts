import { LockMode, MikroORM } from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import pMap from 'p-map';

import { Feeds } from '../entities/Feeds.js';
import type { FeedJob } from '../feedsworker/feeds.consumer.js';
import { KyDatabase, kyselyPluginOptions } from '../mikro-orm.config.js';

const DISPATCH_BATCH_SIZE = 100;
const DISPATCH_MAX_BATCHES = 5;
const DISPATCH_BACKLOG_LIMIT = 1_000;
const FEED_CLAIM_LEASE_MS = 15 * 60_000;

interface ClaimedFeed {
  id: string;
  scheduledFor: number;
}

@Injectable()
export class FeedDispatchService implements OnModuleInit {
  constructor(
    private readonly em: EntityManager,
    @InjectQueue('feeds') private readonly feedQueue: Queue<FeedJob>,
  ) {}

  private readonly logger = new Logger(FeedDispatchService.name);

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

    const kysely = this.em.getKysely<KyDatabase>(kyselyPluginOptions);

    const [firstClaim, ...restClaims] = claims;
    if (!firstClaim) return;

    await kysely
      .updateTable('Feeds')
      .set((eb) => {
        let caseBuilder = eb
          .case('id')
          .when(firstClaim.id)
          .then(new Date(firstClaim.scheduledFor));

        for (const { id, scheduledFor } of restClaims) {
          caseBuilder = caseBuilder.when(id).then(new Date(scheduledFor));
        }

        return {
          nextFetchAt: caseBuilder.else(eb.ref('nextFetchAt')).end(),
        };
      })
      .where(
        'id',
        'in',
        claims.map(({ id }) => id),
      )
      .where('nextFetchAt', '=', claimUntil)
      .execute();
  }

  private async queueBacklog(): Promise<number> {
    const counts = await this.feedQueue.getJobCounts(
      'waiting',
      'active',
      'delayed',
    );
    return Object.values(counts).reduce((sum, count) => sum + (count ?? 0), 0);
  }
}
