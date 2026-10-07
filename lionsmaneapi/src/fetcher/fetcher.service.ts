import { isIP } from 'node:net';
import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { ResiliencePolicy, ResilienceService } from '@nestjs/resilience';
import ky, { HTTPError } from 'ky';
import { Agent, buildConnector } from 'undici';
import { safeLookup } from './fetcher.utils.js';

const USER_AGENT =
  'Mozilla/5.0 (compatible; LionsMane/0.1; +https://codeberg.org/mjoanmiller/lionsmane)';

declare module 'ky' {
  interface Options {
    dispatcher?: Agent;
  }
}

@Injectable()
export class FetcherService implements OnApplicationShutdown {
  private readonly resiliencePolicy: ResiliencePolicy;

  constructor(resilience: ResilienceService) {
    this.resiliencePolicy = resilience.preset('fetcher');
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
    return this.resiliencePolicy.execute(
      async ({ signal: attemptSignal }) => {
        try {
          const urlObj = new URL(url);
          if (!['http:', 'https:'].includes(urlObj.protocol)) {
            throw new Error('Only HTTP(S) feeds are supported');
          }

          if (urlObj.port !== '') {
            // port is an empty string when it's 80 or 443
            throw new Error('Feeds with non-standard ports are not supported');
          }

          if (urlObj.username || urlObj.password) {
            throw new Error('Credentials are not allowed');
          }

          const hostname = urlObj.hostname.replace(/^\[|\]$/g, '');

          if (isIP(hostname) !== 0) {
            throw new Error('IP-address feeds are not supported');
          }

          const resp = await ky.get(url, {
            dispatcher: this.safeAgent,
            headers: {
              'User-Agent': USER_AGENT,
              ...(etagHeader ? { 'If-None-Match': etagHeader } : {}),
              ...(lastModified ? { 'If-Modified-Since': lastModified } : {}),
            },
            retry: { limit: 0 },
            timeout: false,
            signal: attemptSignal,
          });
          const stream = resp.body?.getReader();
          if (!stream) {
            throw new Error('No body stream');
          }
          const len = resp.headers.get('Content-Length');
          if (len && Number(len) > 20971520)
            throw new Error('Content-Length too large');
          const chunks: Uint8Array[] = [];
          let total = 0;
          while (true) {
            const { done, value } = await stream.read();
            if (done) break;
            total += value.length;
            if (total > 20971520) {
              throw new Error('Content-Length too large');
            }
            chunks.push(value);
          }
          return {
            text: Buffer.concat(chunks).toString(),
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
