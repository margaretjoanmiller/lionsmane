import { LookupAddress, LookupOptions, lookup } from 'node:dns';
import ipaddr, { IPv4, IPv6 } from 'ipaddr.js';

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
    throw new Error('Blocked address');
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
