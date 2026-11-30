import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { Articles } from '../entities/Articles.js';
import { Feeds } from '../entities/Feeds.js';
import { FeedUnreadCounts } from '../entities/FeedUnreadCounts.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FetcherModule } from '../fetcher/fetcher.module.js';
import { ArticleReconciliationService } from './article-reconciliation.service.js';
import { FeedDiscoverService } from './feed-discover.service.js';
import { FeedDispatchService } from './feed-dispatch.service.js';
import { FeedIngestionService } from './feed-ingest.service.js';
import { FeedSubscriptionService } from './feed-subscription.service.js';
import { FeedsController } from './feeds.controller.js';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      Feeds,
      Articles,
      Subscriptions,
      FeedUnreadCounts,
    ]),
    FetcherModule,
    BullModule.registerQueue({
      name: 'feeds',
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    }),
  ],
  providers: [
    ArticleReconciliationService,
    FeedIngestionService,
    FeedDispatchService,
    FeedSubscriptionService,
    FeedDiscoverService,
  ],
  controllers: [FeedsController],
  exports: [FeedIngestionService, FeedDispatchService, FeedSubscriptionService],
})
export class FeedsModule {}
