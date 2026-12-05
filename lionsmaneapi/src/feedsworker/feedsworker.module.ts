import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { FeedsModule } from '../feeds/feeds.module.js';
import { FeedsConsumer } from './feeds.consumer.js';

@Module({
  imports: [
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
    FeedsModule,
  ],
  providers: [FeedsConsumer],
})
export class FeedsworkerModule {}
