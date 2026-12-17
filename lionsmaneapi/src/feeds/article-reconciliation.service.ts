import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { chunk, pickBy } from 'remeda';
import { isPresent } from 'ts-extras';

import type { Database, DbTx } from '../db/index.js';
import { articles, enclosures } from '../db/schema.js';
import { cleanRaw, type ParsedEnclosure, type ParsedItem } from './feeds.utils.js';

const ARTICLE_INSERT_BATCH_SIZE = 500;

type ArticleToInsert = typeof articles.$inferInsert;

export interface PendingArticle {
  row: ArticleToInsert;
  enclosures: Array<ParsedEnclosure>;
}

@Injectable()
export class ArticleReconciliationService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async persist(articles: Array<ParsedItem>, feedId: string): Promise<void> {
    const hashes = articles.map((a) => a.article.hash).filter(isPresent);
    const urls = articles.map((a) => a.article.url).filter(isPresent);

    const existing =
      hashes.length === 0 && urls.length === 0
        ? []
        : await this.db.query.articles.findMany({
            where: {
              feedId,
              OR: [
                ...(hashes.length > 0 ? [{ hash: { inArray: hashes } }] : []),
                ...(urls.length > 0 ? [{ url: { $in: urls } }] : []),
              ],
            },
          });
    // : await this.articleRepo.find({
    //     feed: feedId,
    //     $or: [
    //       ...(hashes.length > 0 ? [{ hash: { $in: hashes } }] : []),
    //       ...(urls.length > 0 ? [{ url: { $in: urls } }] : []),
    //     ],
    //   });

    const byHash = new Map(existing.map((a) => [a.hash, a]));
    const byUrl = new Map(existing.filter((a) => a.url !== null).map((a) => [a.url as string, a]));

    const pending: Array<PendingArticle> = [];
    const pendingByHash = new Map<string, PendingArticle>();
    const pendingByUrl = new Map<string, PendingArticle>();

    for (const item of articles) {
      const incoming = item.article;
      const existingArticle =
        byHash.get(incoming.hash) ?? (incoming.url ? byUrl.get(incoming.url) : undefined);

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
        (incoming.url ? pendingByUrl.get(incoming.url) : undefined);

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
      const row: ArticleToInsert = {
        feedId: feedId,
        hash: incoming.hash,
        title: incoming.title ?? null,
        url: incoming.url ?? null,
        description: cleaned.cleanDescription,
        rawContent: cleaned.rawContent,
        readableHtml: cleaned.htmlContent,
        readableText: cleaned.textContent,
        fullArticleHtml: incoming.fullArticleHtml ?? null,
        fullArticleText: incoming.fullArticleText ?? null,
        published: incoming.published ?? null,
        updated: incoming.updated ?? null,
        categories: incoming.categories ?? null,
        authors: incoming.authors ?? null,
        image: incoming.image ?? null,
        imageAlt: incoming.imageAlt ?? null,
        media: { contents: incoming.media ?? undefined },
        itunes: incoming.itunes ?? null,
        youtube: incoming.youtube ?? null,
      };

      const entry: PendingArticle = { row, enclosures: item.enclosures };
      pending.push(entry);
      pendingByHash.set(incoming.hash, entry);
      if (incoming.url) pendingByUrl.set(incoming.url, entry);
    }

    for (const batch of chunk(pending, ARTICLE_INSERT_BATCH_SIZE)) {
      await this.insertNewArticles(batch);
    }

    await this.em.flush();
  }

  private async insertNewArticles(articles: Array<PendingArticle>): Promise<void> {
    if (articles.some((a) => a.enclosures.length > 0)) {
      await this.db.transaction((tx) => this.insertArticles(tx, articles));
      return;
    }

    await this.insertArticles(this.db, articles);
  }

  private async insertArticles(db: DbTx, arts: Array<PendingArticle>): Promise<void> {
    const inserted = await db
      .insert(articles)
      .values(arts.map((a) => a.row))
      .onConflictDoNothing({ target: [articles.hash, articles.feedId] })
      .returning();

    const idByHash = new Map<string, string>();
    for (const row of inserted ?? []) {
      idByHash.set(row.hash as string, row.id as string);
    }

    const encs: Array<typeof enclosures.$inferInsert> = arts.flatMap(
      ({ row, enclosures: items }) => {
        const articleId = idByHash.get(row.hash as string);
        if (!articleId) return [];

        return items.map((enclosure) => ({
          articleId: articleId,
          url: enclosure.url,
          size: enclosure.size ?? null,
          mimeType: enclosure.mimeType ?? null,
        }));
      },
    );
    await this.db.insert(enclosures).values(encs);
  }
}

function sameDate(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return (a?.getTime() ?? null) === (b?.getTime() ?? null);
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
      media: incoming.media ?? null,
      itunes: incoming.itunes ?? null,
      youtube: incoming.youtube ?? null,
    },
    (value) => value !== undefined,
  );
}

function pendingArticleChanged(row: ArticleToInsert, incoming: ParsedItem['article']): boolean {
  return (
    row.title !== (incoming.title ?? null) ||
    row.url !== (incoming.url ?? null) ||
    !sameDate(row.published as Date | null | undefined, incoming.published) ||
    !sameDate(row.updated as Date | null | undefined, incoming.updated)
  );
}

function articleChanged(existing: Articles, incoming: ParsedItem['article']): boolean {
  return (
    existing.title !== (incoming.title ?? null) ||
    existing.url !== (incoming.url ?? null) ||
    !sameDate(existing.published, incoming.published) ||
    !sameDate(existing.updated, incoming.updated)
  );
}
