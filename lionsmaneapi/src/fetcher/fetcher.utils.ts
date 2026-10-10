import { LookupAddress, LookupOptions, lookup } from 'node:dns';
import { isIP } from 'node:net';
import { ResilienceTimeoutError } from '@nestjs/resilience';
import ipaddr, { IPv4, IPv6 } from 'ipaddr.js';
import { HTTPError, NetworkError } from 'ky';
import { BlockedAddressError } from './fetcher.errors.js';

type LookupCb = (
  err: NodeJS.ErrnoException | null,
  addressOrAddresses: string | LookupAddress[],
  family?: number,
) => void;

export function assertSafeAddress(raw: string): void {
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
    throw new BlockedAddressError('Blocked address');
}

export function safeLookup(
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

export function assertFetchableUrl(raw: string): URL {
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol))
    throw new Error('Only HTTP(S) feeds are supported');
  if (url.port !== '') throw new Error('Non-standard ports are not supported');
  if (url.username || url.password)
    throw new Error('Credentials are not allowed');
  if (isIP(url.hostname.replace(/^\[|\]$/g, '')) !== 0)
    throw new Error('IP-address feeds are not supported');
  return url;
}

const rootCause = (err: unknown): unknown => {
  let current = err;
  while (current instanceof Error && current.cause !== undefined)
    current = current.cause;
  return current;
};

export const isTransientFeedError = (err: unknown): boolean =>
  !(rootCause(err) instanceof BlockedAddressError) &&
  (err instanceof ResilienceTimeoutError ||
    err instanceof NetworkError ||
    (err instanceof HTTPError &&
      (err.response.status === 408 ||
        err.response.status === 429 ||
        err.response.status >= 500)));

export const isPermanentFeedError = (err: unknown): boolean =>
  !isTransientFeedError(err);
