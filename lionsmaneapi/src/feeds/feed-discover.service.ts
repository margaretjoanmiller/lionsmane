import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as cheerio from 'cheerio';
import { parseFeed } from 'feedsmith';
import pMap from 'p-map';
import { unique } from 'remeda';
import { isPresent } from 'ts-extras';

import { FetcherService } from '../fetcher/fetcher.service.js';
import type { DiscoverOut } from './dto/discover.zod.js';

const ALTERNATE_FEED_MIME_TYPES = new Set([
  'application/rss+xml',
  'application/atom+xml',
  'application/feed+json',
  'application/rdf+xml',
]);

function extractDiscoveredFeed(raw: string, url: string): DiscoverOut | null {
  try {
    const { format, feed } = parseFeed(raw, {
      parseDateFn: () => new Date(),
    });
    const title =
      feed.title instanceof Object
        ? feed.title.value || null
        : feed.title || null;

    return {
      format,
      url,
      title,
    };
  } catch {
    return null;
  }
}

function extractAlternateFeedUrls(html: string, baseUrl: URL): string[] {
  const $ = cheerio.load(html);
  const discovered: string[] = [];

  $('link').each((_index, element) => {
    const rel = $(element)
      .attr('rel')
      ?.toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!rel?.includes('alternate')) {
      return;
    }

    const type = $(element).attr('type')?.split(';')[0]?.trim().toLowerCase();
    if (!type || !ALTERNATE_FEED_MIME_TYPES.has(type)) {
      return;
    }

    const href = $(element).attr('href')?.trim();
    if (!href) {
      return;
    }

    try {
      discovered.push(new URL(href, baseUrl).toString());
    } catch {
      return;
    }
  });

  return unique(discovered);
}

@Injectable()
export class FeedDiscoverService {
  constructor(private readonly fetcher: FetcherService) {}

  private readonly logger = new Logger(FeedDiscoverService.name);

  async discover(url: string, signal: AbortSignal): Promise<DiscoverOut[]> {
    try {
      let urlToSearch: URL;
      if (URL.canParse(url)) {
        urlToSearch = new URL(url);
      } else if (URL.canParse(`https://${url}`)) {
        urlToSearch = new URL(`https://${url}`);
      } else {
        throw new BadRequestException('Invalid URL');
      }

      const targetUrl = urlToSearch.toString();
      const resp = await this.fetcher.safeFetch(targetUrl, signal);

      const directFeed = extractDiscoveredFeed(resp.text, targetUrl);
      if (directFeed) {
        return [directFeed];
      }

      const alternateUrls = extractAlternateFeedUrls(resp.text, urlToSearch);
      if (alternateUrls.length === 0) {
        throw new BadRequestException('This url does not contain any feeds');
      }

      const feeds = await pMap(
        alternateUrls,
        async (feedUrl) => {
          try {
            const data = await this.fetcher.safeFetch(feedUrl, signal);
            return extractDiscoveredFeed(data.text, feedUrl);
          } catch (error) {
            this.logger.debug(
              `Error fetching alternate feed: ${feedUrl}`,
              error,
            );
            return null;
          }
        },
        { concurrency: 2 },
      );

      const validFeeds = feeds.filter(isPresent);
      if (validFeeds.length === 0) {
        throw new BadRequestException('This url does not contain any feeds');
      }

      return validFeeds;
    } catch (error) {
      this.logger.error('Invalid URL or URL contains no feeds', error);
      throw new BadRequestException('Invalid URL or URL contains no feeds', {
        cause: error,
      });
    }
  }
}
