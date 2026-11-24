import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { FeedSubscriptionService } from '../feeds/feed-subscription.service.js';

@Injectable()
export class CronService {
  constructor(private readonly subscriptionService: FeedSubscriptionService) {}

  @Cron('*/45 * * * *')
  async removeOrphanFeedsCron() {
    await this.subscriptionService.removeOrphanFeeds();
  }
}
