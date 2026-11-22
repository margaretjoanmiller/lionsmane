import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { CircuitOpenError } from '@nestjs/resilience';
import { Job, UnrecoverableError } from 'bullmq';

import { isPermanentFeedError } from '../fetcher/fetcher.utils.js';
import { FeedsService } from './feeds.service.js';

export type FeedJob =
  | { type: 'fetch'; feedId: string }
  | { type: 'import'; url: string; folderName?: string; userId: string };

function errorText(error: unknown): string {
  return error instanceof Error ? error.message || error.name : String(error);
}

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
            throw error;
          }

          const message = errorText(error);

          try {
            await this.feedService.addFeedError(job.data.feedId, message);
          } catch (recordError) {
            this.logger.error(
              `Could not record error for feed ${job.data.feedId}`,
              recordError,
            );
          }

          if (isPermanentFeedError(error)) {
            throw new UnrecoverableError(message);
          }
          throw error;
        }
      }
      case 'import': {
        const controller = new AbortController();
        return await this.feedService.newFeed(
          {
            url: job.data.url,
            folderName: job.data.folderName,
          },
          job.data.userId,
          controller.signal,
        );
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
    if (job.data.type === 'fetch') {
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
}
