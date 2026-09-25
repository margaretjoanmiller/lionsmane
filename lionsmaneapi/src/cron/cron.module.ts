import { MikroOrmModule } from '@mikro-orm/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { Feeds } from '../entities/Feeds.js';
import { FeedsModule } from '../feeds/feeds.module.js';
import { CronService } from './cron.service.js';

@Module({
  imports: [
    FeedsModule,
    MikroOrmModule.forFeature([Feeds]),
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
  providers: [CronService],
})
export class CronModule {}
