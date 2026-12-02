import { NotFoundError } from '@mikro-orm/core';
import { DetectError, MalformedError, ParseError } from 'feedsmith';
import { HTTPError, NetworkError, ResponseSizeError } from 'ky';
import { BlockedAddressError, FeedUrlError } from './fetcher.errors.js';
import {
  assertFetchableUrl,
  assertSafeAddress,
  isPermanentFeedError,
  tryParseFetchableUrl,
} from './fetcher.utils.js';

describe('assertFetchableUrl', () => {
  it.each([
    ['https://example.com/feed.xml', 'example.com'],
    ['http://example.com', 'example.com'],
  ])('should accept %s', (raw, hostname) =>
    expect(assertFetchableUrl(raw).hostname).toBe(hostname),
  );

  it.each([
    'ftp://example.com/feed',
    'https://example.com:8080/feed',
    'https://user:pass@example.com/feed',
    'https://93.184.216.34/feed',
    'https://[2001:db8::1]/feed',
    'ssh://example.com',
  ])('should reject %s', (raw) => {
    expect(() => assertFetchableUrl(raw)).toThrow(FeedUrlError);
  });
});

describe('assertSafeAddress', () => {
  it('should allow public unicast addresses', () => {
    expect(() => assertSafeAddress('1.2.3.4')).not.toThrow();
    expect(() => assertSafeAddress('2606:4700:4700::1111')).not.toThrow();
  });

  it.each([
    '127.0.0.1',
    '10.0.0.5',
    '169.254.169.254', // the cloud-metadata SSRF target
    '0.0.0.0',
    '224.0.0.1',
    '::1',
    'fe80::1',
  ])('should block %s', (ip) => {
    expect(() => assertSafeAddress(ip)).toThrow(BlockedAddressError);
  });

  it('should see through IPv4-mapped IPv6 addresses', () => {
    expect(() => assertSafeAddress('::ffff:127.0.0.1')).toThrow(
      BlockedAddressError,
    );
    expect(() => assertSafeAddress('::ffff:169.254.169.254')).toThrow(
      BlockedAddressError,
    );
    expect(() => assertSafeAddress('::ffff:93.184.216.34')).not.toThrow();
  });
});

describe('tryParseFetchableUrl', () => {
  it('returns undefined', () => {
    expect(tryParseFetchableUrl('://example.com/feed.xml')).toBeUndefined();
  });
  it('returns a URL', () => {
    expect(tryParseFetchableUrl('https://example.com/feed.xml')).toBeInstanceOf(
      URL,
    );
  });
});

describe('isPermanentFeedError', () => {
  const request = new Request('https://example.com/feed.xml');
  const httpError = (status: number) =>
    new HTTPError(new Response(null, { status }), request, {} as never);
  const dnsError = Object.assign(new Error('DNS lookup failed'), {
    code: 'ENOTFOUND',
  });

  it.each([
    ['parse errors', new ParseError('Invalid feed')],
    ['detection errors', new DetectError('Unsupported feed')],
    ['malformed errors', new MalformedError('Malformed feed')],
    ['blocked addresses', new BlockedAddressError('Blocked address')],
    ['invalid feed URLs', new FeedUrlError('Invalid URL')],
    ['oversized responses', new ResponseSizeError(request, 1024)],
    [
      'not-found errors',
      NotFoundError.findOneFailed('Feed', { id: 'missing' }),
    ],
    [
      'DNS name-not-found errors',
      new NetworkError(request, { cause: dnsError }),
    ],
  ])('classifies %s as permanent', (_label, error) => {
    expect(isPermanentFeedError(error)).toBe(true);
  });

  it.each([
    ['other network errors', new NetworkError(request)],
    ['unknown errors', new Error('Unexpected failure')],
    ['non-error values', 'unexpected failure'],
  ])('classifies %s as transient', (_label, error) => {
    expect(isPermanentFeedError(error)).toBe(false);
  });

  it.each([
    [400, true],
    [404, true],
    [408, false],
    [429, false],
    [499, true],
    [500, false],
  ])('classifies HTTP %i as permanent=%s', (status, permanent) => {
    expect(isPermanentFeedError(httpError(status))).toBe(permanent);
  });
});
