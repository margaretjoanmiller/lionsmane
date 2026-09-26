import { EntityRepository } from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectRepository } from '@mikro-orm/nestjs';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { Feeds } from '../entities/Feeds.js';
import { FeedJob } from '../feeds/feeds.consumer.js';

@Injectable()
export class CronService {
  constructor(
    @InjectRepository(Feeds)
    private readonly feedRepo: EntityRepository<Feeds>,
    @InjectQueue('feeds') private feedQueue: Queue<FeedJob>,
  ) {}

  private readonly logger = new Logger(CronService.name);

  @Cron('0/45 * * * *')
  @CreateRequestContext()
  async fetchFeeds() {
    this.logger.log('Fetching new articles');
    const feeds = await this.feedRepo.findAll({ fields: ['id'] });

    const feedArray = feeds.map((f) => f.id);

    for (const feed in feedArray) {
      await this.feedQueue.add(`periodic ${feed}`, {
        type: 'fetch',
        feedId: feed,
      });
    }
  }
}
