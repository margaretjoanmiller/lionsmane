import { NotFoundError } from '@mikro-orm/core';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { CircuitOpenError } from '@nestjs/resilience';
import { Job, UnrecoverableError } from 'bullmq';
import { isPermanentFeedError } from '../fetcher/fetcher.utils.js';
import { FeedsService } from './feeds.service.js';

export type FeedJob = { type: 'fetch'; feedId: string };

@Processor('feeds', {
  concurrency: 5,
  removeOnComplete: { age: 24 * 3600, count: 1000 },
  removeOnFail: { age: 7 * 24 * 3600, count: 5000 },
})
export class FeedsConsumer extends WorkerHost {
  constructor(private readonly feedService: FeedsService) {
    super();
  }

  private readonly logger = new Logger(FeedsConsumer.name);

  async process(job: Job<FeedJob>) {
    switch (job.data.type) {
      case 'fetch': {
        try {
          const controller = new AbortController();
          await this.feedService.extractArticlesFromFeed(
            job.data.feedId,
            controller.signal,
          );
          break;
        } catch (error: unknown) {
          if (error instanceof CircuitOpenError) {
            this.logger.warn(
              `host breaker open — deferring feed ${job.data.feedId}`,
            );
            throw new UnrecoverableError(`deferred: ${String(error)}`);
          }
          if (isPermanentFeedError(error) || error instanceof NotFoundError) {
            throw new UnrecoverableError('This feed is broken');
          }
          break;
        }
      }
      default: {
        break;
      }
    }
  }

  @OnWorkerEvent('error')
  onError(error: Error) {
    this.logger.error('Error processing feed job', error);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<FeedJob> | undefined, err: Error) {
    if (!job) return;
    const state = await job.getState();
    if (state === 'failed') {
      this.logger.error(
        `feed ${job.data.feedId} failed permanently: ${err.message}`,
      );
    } else {
      this.logger.debug(
        `feed ${job.data.feedId} attempt ${job.attemptsMade} failed — retrying`,
      );
    }
  }
}
