import { Module } from '@nestjs/common';

import { FeedsModule } from '../feeds/feeds.module.js';
import { CronService } from './cron.service.js';

@Module({
  imports: [FeedsModule],
  providers: [CronService],
})
export class CronModule {}
