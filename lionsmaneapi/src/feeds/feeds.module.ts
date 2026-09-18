import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { FetcherModule } from '../fetcher/fetcher.module.js';
import { FeedsConsumer } from './feeds.consumer.js';
import { FeedsController } from './feeds.controller.js';
import { FeedsService } from './feeds.service.js';

@Module({
  imports: [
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
  providers: [FeedsService, FeedsConsumer],
  controllers: [FeedsController],
})
export class FeedsModule {}
