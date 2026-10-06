import { LookupAddress, LookupOptions, lookup } from 'node:dns';
import { isIP } from 'node:net';
import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import ipaddr, { IPv4, IPv6 } from 'ipaddr.js';
import ky, { HTTPError } from 'ky';
import { Agent, buildConnector } from 'undici';

const USER_AGENT =
  'Mozilla/5.0 (compatible; LionsMane/0.1; +https://codeberg.org/mjoanmiller/lionsmane)';

declare module 'ky' {
  interface Options {
    dispatcher?: Agent;
  }
}

type LookupCb = (
  err: NodeJS.ErrnoException | null,
  addressOrAddresses: string | LookupAddress[],
  family?: number,
) => void;

function assertSafeAddress(raw: string): void {
  const addr = ipaddr.parse(raw);

  let effective: IPv6 | IPv4;
  if (addr.kind() === 'ipv6') {
    const v6 = addr as IPv6;
    if (v6.isIPv4MappedAddress()) effective = v6.toIPv4Address();
    else effective = addr;
  } else {
    effective = addr;
  }

  if (!new Set(['unicast']).has(effective.range()))
    // we only want normal, unicast addresses
    throw new Error('Blocked address');
}

function safeLookup(
  hostname: string,
  options: LookupOptions,
  callback: LookupCb,
) {
  lookup(
    hostname,
    { ...options, all: true, verbatim: true },
    (err, addresses) => {
      if (err) return callback(err, addresses);
      try {
        for (const { address } of addresses) assertSafeAddress(address);
      } catch (e) {
        return callback(e as NodeJS.ErrnoException, addresses);
      }
      const safe = addresses as LookupAddress[];
      options.all
        ? callback(null, safe)
        : // biome-ignore lint/style/noNonNullAssertion: we're getting at least one address
          callback(null, safe.at(0)!.address, safe.at(0)!.family);
    },
  );
}
@Injectable()
export class FetcherService implements OnApplicationShutdown {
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
    controller: AbortController,
    etagHeader?: string | null,
    lastModified?: string | null,
  ): Promise<{
    text: string | 'Not-Modified';
    etag?: string | null;
    lastModified?: string | null;
  }> {
    try {
      const urlObj = new URL(url);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error('Only HTTP(S) feeds are supported');
      }

      if (urlObj.username || urlObj.password) {
        throw new Error('Credentials are not allowed');
      }

      const hostname = urlObj.hostname.replace(/^\[|\]$/g, '');

      if (isIP(hostname) !== 0) {
        throw new Error('IP-address feeds are not supported');
      }

      const timeoutAndSignal = AbortSignal.any([
        AbortSignal.timeout(5000),
        controller.signal,
      ]);

      const resp = await ky.get(url, {
        dispatcher: this.safeAgent,
        headers: {
          'User-Agent': USER_AGENT,
          ...(etagHeader ? { 'If-None-Match': etagHeader } : {}),
          ...(lastModified ? { 'If-Modified-Since': lastModified } : {}),
        },
        timeout: 5000,
        signal: timeoutAndSignal,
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
          controller.abort();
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
  }
}
