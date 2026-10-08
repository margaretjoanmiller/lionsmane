import { EntityManager } from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { Feeds } from '../entities/Feeds.js';
import { FeedJob } from '../feeds/feeds.consumer.js';

@Injectable()
export class CronService {
  constructor(
    @InjectQueue('feeds') private feedQueue: Queue<FeedJob>,
    private readonly em: EntityManager,
  ) {}

  private readonly logger = new Logger(CronService.name);

  //TODO: Reaper for old feeds and their job schedulers
}
