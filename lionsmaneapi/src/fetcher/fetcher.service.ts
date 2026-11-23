import { isIP } from 'node:net';

import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { ResiliencePolicy, ResilienceService } from '@nestjs/resilience';
import ky, { HTTPError } from 'ky';
import normalizeUrl from 'normalize-url';
import { Agent, buildConnector } from 'undici';
import {
  assertFetchableUrl,
  isTransientFeedError,
  safeLookup,
} from './fetcher.utils.js';

const USER_AGENT = 'LionsMane/0.1; +https://codeberg.org/mjoanmiller/lionsmane';

declare module 'ky' {
  interface Options {
    dispatcher?: Agent;
  }
}

@Injectable()
export class FetcherService implements OnApplicationShutdown {
  private readonly resilience: ResilienceService;
  private readonly policies = new Map<string, ResiliencePolicy>();

  constructor(resilience: ResilienceService) {
    this.resilience = resilience;
  }
  private policyFor(target: URL): ResiliencePolicy {
    const key = `feed-host:${target.hostname}`;
    let policy = this.policies.get(key);
    if (!policy) {
      policy = this.resilience.create(
        {
          retry: { attempts: 2, retryIf: isTransientFeedError },
          timeout: '20s',
          circuitBreaker: {
            failureRateThreshold: 50,
            minimumCalls: 10,
            openDuration: '30s',
            recordIf: isTransientFeedError,
          },
        },
        key,
      );
      this.policies.set(key, policy);
    }
    return policy;
  }

  private readonly baseConnector = buildConnector({
    lookup: safeLookup,
    timeout: 10_000,
  });

  private readonly safeConnector: typeof this.baseConnector = (
    options,
    callback,
  ) => {
    const hostname = options.hostname.replace(/^\[|\]$/g, '');

    if (isIP(hostname) !== 0) {
      callback(new Error('IP-address feeds are not supported'), null);
      return;
    }
    return this.baseConnector(options, callback);
  };

  private readonly safeAgent = new Agent({
    connect: this.safeConnector,
  });

  async onApplicationShutdown() {
    await this.safeAgent.close();
  }

  async safeFetch(
    url: string,
    signal: AbortSignal,
    etagHeader?: string | null,
    lastModified?: string | null,
  ): Promise<{
    text: string | 'Not-Modified';
    etag?: string | null;
    lastModified?: string | null;
  }> {
    const target = assertFetchableUrl(
      normalizeUrl(url, {
        sortQueryParameters: false,
      }),
    );
    return this.policyFor(target).execute(
      async ({ signal: attemptSignal }) => {
        try {
          const resp = await ky.get(target, {
            dispatcher: this.safeAgent,
            headers: {
              'User-Agent': USER_AGENT,
              ...(etagHeader ? { 'If-None-Match': etagHeader } : {}),
              ...(lastModified ? { 'If-Modified-Since': lastModified } : {}),
            },
            retry: { limit: 0 },
            timeout: false,
            maxResponseSize: 20 * 1024 * 1024,
            signal: attemptSignal,
          });
          return {
            text: await resp.text(),
            etag: resp.headers.get('ETag'),
            lastModified: resp.headers.get('Last-Modified'),
          };
        } catch (err) {
          if (err instanceof HTTPError && err.response.status === 304) {
            return {
              text: 'Not-Modified' as const,
              etag: null,
              lastModified: null,
            };
          }
          throw err;
        }
      },
      { signal },
    );
  }
}
