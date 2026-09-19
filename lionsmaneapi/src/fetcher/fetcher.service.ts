import dns from 'node:dns/promises';
import { isIP } from 'node:net';

import { Injectable } from '@nestjs/common';
import ipaddr from 'ipaddr.js';
import ky, { HTTPError } from 'ky';

@Injectable()
export class FetcherService {
  private USER_AGENT =
    'Mozilla/5.0 (compatible; LionsMane/0.1; +https://codeberg.org/mjoanmiller/lionsmane)';
  async dnsCheck(url: URL) {
    const hostname = url.hostname.replace(/^\[|\]$/g, '');

    const addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true,
    });

    addresses.forEach((a) => {
      const address = ipaddr.parse(a.address);
      const range = address.range();

      if (
        [
          'private',
          'loopback',
          'linkLocal',
          'unspecified',
          'multicast',
          'reserved',
        ].includes(range)
      ) {
        throw new Error('Blocked address');
      }
    });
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
      await this.dnsCheck(urlObj);

      const resp = await ky.get(url, {
        headers: {
          'User-Agent': this.USER_AGENT,
          ...(etagHeader ? { 'If-None-Match': etagHeader } : {}),
          ...(lastModified ? { 'If-Modified-Since': lastModified } : {}),
        },
        timeout: 5000,
        retry: 5,
        // redirect: 'manual',
        signal: controller.signal,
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
