import { EntityRepository, type RequiredEntityData } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { chunk, isDeepEqual, pickBy } from 'remeda';
import { isPresent } from 'ts-extras';

import { Articles } from '../entities/Articles.js';
import { Enclosures } from '../entities/Enclosures.js';
import { cleanRaw, hashSource, type ParsedEnclosure, type ParsedItem } from './feeds.utils.js';

const ARTICLE_INSERT_BATCH_SIZE = 500;

export interface PendingArticle {
  row: RequiredEntityData<Articles>;
  enclosures: Array<ParsedEnclosure>;
}

@Injectable()
export class ArticleReconciliationService {
  constructor(
    @InjectRepository(Articles)
    private readonly articleRepo: EntityRepository<Articles>,
    private readonly em: EntityManager,
  ) {}

  async persist(articles: Array<ParsedItem>, feedId: string): Promise<void> {
    const hashes = articles.map((a) => a.article.hash).filter(isPresent);
    const urls = articles.map((a) => a.article.url).filter(isPresent);

    const existing =
      hashes.length === 0 && urls.length === 0
        ? []
        : await this.articleRepo.find({
            feed: feedId,
            $or: [
              ...(hashes.length > 0 ? [{ hash: { $in: hashes } }] : []),
              ...(urls.length > 0 ? [{ url: { $in: urls } }] : []),
            ],
          });

    const byHash = new Map(existing.map((a) => [a.hash, a]));
    const byUrl = new Map(existing.filter((a) => a.url !== null).map((a) => [a.url as string, a]));

    const firstSeen = Date.now();
    const pending: Array<PendingArticle> = [];
    const pendingByHash = new Map<string, PendingArticle>();
    const pendingByUrl = new Map<string, PendingArticle>();

    for (const item of articles) {
      const incoming = item.article;
      const fallbackUrl = item.hasSourceId ? undefined : incoming.url;
      const existingArticle =
        byHash.get(incoming.hash) ?? (fallbackUrl ? byUrl.get(fallbackUrl) : undefined);

      if (existingArticle) {
        if (articleChanged(existingArticle, incoming)) {
          this.articleRepo.assign(existingArticle, articleChanges(incoming));
        }

        if (existingArticle.hash !== incoming.hash) {
          existingArticle.hash = incoming.hash;
          byHash.set(incoming.hash, existingArticle);
        }
        continue;
      }

      const pendingArticle =
        pendingByHash.get(incoming.hash) ??
        (fallbackUrl ? pendingByUrl.get(fallbackUrl) : undefined);

      if (pendingArticle) {
        if (pendingArticleChanged(pendingArticle.row, incoming)) {
          Object.assign(pendingArticle.row, articleChanges(incoming));
        }

        if (pendingArticle.row.hash !== incoming.hash) {
          pendingArticle.row.hash = incoming.hash;
          pendingByHash.set(incoming.hash, pendingArticle);
        }
        continue;
      }

      const cleaned = cleanRaw(incoming);
      const row: RequiredEntityData<Articles> = {
        feed: feedId,
        hash: incoming.hash,
        title: incoming.title ?? null,
        url: incoming.url ?? null,
        description: cleaned.cleanDescription,
        rawContent: cleaned.rawContent,
        readableHtml: cleaned.htmlContent,
        readableText: cleaned.textContent,
        fullArticleHtml: incoming.fullArticleHtml ?? null,
        fullArticleText: incoming.fullArticleText ?? null,
        // Undated articles use the time we first saw them, staggered to keep feed order.
        published: incoming.published ?? new Date(firstSeen - pending.length),
        updated: incoming.updated ?? null,
        categories: incoming.categories ?? null,
        authors: incoming.authors ?? null,
        image: incoming.image ?? null,
        imageAlt: incoming.imageAlt ?? null,
        contentHash: contentHashOf(incoming),
        media: incoming.media ?? null,
        itunes: incoming.itunes ?? null,
        youtube: incoming.youtube ?? null,
      };

      const entry: PendingArticle = { row, enclosures: item.enclosures };
      pending.push(entry);
      pendingByHash.set(incoming.hash, entry);
      if (incoming.url) pendingByUrl.set(incoming.url, entry);
    }

    for (const batch of chunk(pending, ARTICLE_INSERT_BATCH_SIZE)) {
      // oxlint-disable-next-line no-await-in-loop
      await this.insertNewArticles(batch);
    }

    await this.em.flush();
  }

  private async insertNewArticles(articles: Array<PendingArticle>): Promise<void> {
    if (articles.some((a) => a.enclosures.length > 0)) {
      await this.em.transactional((em) => this.insertArticles(em, articles));
      return;
    }

    await this.insertArticles(this.em, articles);
  }

  private async insertArticles(em: EntityManager, articles: Array<PendingArticle>): Promise<void> {
    const inserted = await em
      .createQueryBuilder(Articles)
      .insert(articles.map((a) => a.row))
      .onConflict(['hash', 'feed'])
      .ignore()
      .returning(['id', 'hash'])
      .execute('run');

    const idByHash = new Map<string, string>();
    for (const row of inserted.rows ?? []) {
      idByHash.set(row.hash as string, row.id as string);
    }

    const enclosures: Array<RequiredEntityData<Enclosures>> = articles.flatMap(
      ({ row, enclosures: items }) => {
        const articleId = idByHash.get(row.hash as string);
        if (!articleId) return [];

        return items.map((enclosure) => ({
          article: articleId,
          url: enclosure.url,
          size: enclosure.size ?? null,
          mimeType: enclosure.mimeType ?? null,
        }));
      },
    );

    if (enclosures.length > 0) {
      await em.insertMany(Enclosures, enclosures);
    }
  }
}

function sameDate(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return (a?.getTime() ?? null) === (b?.getTime() ?? null);
}

/** An undated item keeps the date it was stored with. */
function publishedChanged(
  stored: Date | null | undefined,
  incoming: Date | null | undefined,
): boolean {
  return !!incoming && !sameDate(stored, incoming);
}

function contentHashOf(incoming: ParsedItem['article']): string {
  return hashSource(JSON.stringify([incoming.rawContent ?? null, incoming.description ?? null]));
}

function articleChanges(incoming: ParsedItem['article']) {
  const cleaned = cleanRaw(incoming);

  return pickBy(
    {
      title: incoming.title,
      url: incoming.url,
      rawContent: cleaned.rawContent,
      readableHtml: cleaned.htmlContent,
      readableText: cleaned.textContent,
      description: cleaned.cleanDescription,
      published: incoming.published,
      updated: incoming.updated,
      categories: incoming.categories ?? null,
      authors: incoming.authors ?? null,
      image: incoming.image,
      imageAlt: incoming.imageAlt,
      contentHash: contentHashOf(incoming),
      media: incoming.media ?? null,
      itunes: incoming.itunes ?? null,
      youtube: incoming.youtube ?? null,
    },
    (value) => value !== undefined,
  );
}

function pendingArticleChanged(
  row: RequiredEntityData<Articles>,
  incoming: ParsedItem['article'],
): boolean {
  return (
    row.title !== (incoming.title ?? null) ||
    row.url !== (incoming.url ?? null) ||
    row.contentHash !== contentHashOf(incoming) ||
    publishedChanged(row.published as Date | null | undefined, incoming.published) ||
    !sameDate(row.updated as Date | null | undefined, incoming.updated)
  );
}

function articleChanged(existing: Articles, incoming: ParsedItem['article']): boolean {
  return (
    existing.title !== (incoming.title ?? null) ||
    existing.url !== (incoming.url ?? null) ||
    existing.contentHash !== contentHashOf(incoming) ||
    publishedChanged(existing.published, incoming.published) ||
    !sameDate(existing.updated, incoming.updated) ||
    !isDeepEqual(existing.authors ?? null, incoming.authors ?? null)
  );
}
