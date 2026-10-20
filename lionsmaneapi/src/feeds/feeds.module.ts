import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { Articles } from '../entities/Articles.js';
import { Feeds } from '../entities/Feeds.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FetcherModule } from '../fetcher/fetcher.module.js';
import { FeedDiscoverService } from './feed-discover.service.js';
import { FeedsConsumer } from './feeds.consumer.js';
import { FeedsController } from './feeds.controller.js';
import { FeedsService } from './feeds.service.js';

@Module({
  imports: [
    MikroOrmModule.forFeature([Feeds, Articles, Subscriptions]),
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
    BullBoardModule.forFeature({
      name: 'feeds',
      adapter: BullMQAdapter,
    }),
  ],
  providers: [FeedsService, FeedsConsumer, FeedDiscoverService],
  controllers: [FeedsController],
  exports: [FeedsService],
})
export class FeedsModule {}
