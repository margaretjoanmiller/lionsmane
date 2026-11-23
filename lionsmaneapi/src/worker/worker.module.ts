import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CronModule } from '../cron/cron.module.js';
import { FeedsworkerModule } from '../feedsworker/feedsworker.module.js';
import { InfraModule } from '../infra/infra.module.js';

@Module({
  imports: [
    InfraModule,
    ScheduleModule.forRoot(),
    CronModule,
    FeedsworkerModule,
  ],
})
export class WorkerModule {}
