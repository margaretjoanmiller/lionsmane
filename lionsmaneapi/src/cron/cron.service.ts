import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { FeedsService } from '../feeds/feeds.service.js';

@Injectable()
export class CronService {
  constructor(private readonly feedService: FeedsService) {}

  @Cron('*/45 * * * * *')
  async removeOrphanFeedsCron() {
    await this.feedService.removeOrphanFeeds();
  }
}
