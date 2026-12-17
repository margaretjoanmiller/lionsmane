import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { getColumns, inArray, sql } from 'drizzle-orm';
import { chunk } from 'remeda';

import type { Database, DbTx } from '../db/index.js';
import { articles, enclosures } from '../db/schema.js';
import { cleanRaw, type ParsedItem } from './feeds.utils.js';

const BATCH_SIZE = 1000;

type ArticleToInsert = typeof articles.$inferInsert;

const FEED_OWNED_COLUMNS = [
  'title',
  'url',
  'description',
  'rawContent',
  'readableHtml',
  'readableText',
  'published',
  'updated',
  'categories',
  'authors',
  'image',
  'imageAlt',
  'media',
  'itunes',
  'youtube',
] as const satisfies ReadonlyArray<keyof ArticleToInsert>;

const articleColumns = getColumns(articles);

const overwriteSet = Object.fromEntries(
  FEED_OWNED_COLUMNS.map((key) => [key, sql`excluded.${sql.identifier(articleColumns[key].name)}`]),
);

const changedWhere = sql`(${sql.join(
  FEED_OWNED_COLUMNS.map((key) => sql`${articleColumns[key]}`),
  sql`, `,
)}) is distinct from (${sql.join(
  FEED_OWNED_COLUMNS.map((key) => sql`excluded.${sql.identifier(articleColumns[key].name)}`),
  sql`, `,
)})`;

interface PendingArticle {
  row: ArticleToInsert;
  enclosures: ParsedItem['enclosures'];
}

@Injectable()
export class ArticleReconciliationService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async persist(items: Array<ParsedItem>, feedId: string): Promise<void> {
    const pending = dedupeByHash(items, feedId);
    if (pending.length === 0) return;

    await this.db.transaction(async (tx) => {
      for (const batch of chunk(pending, BATCH_SIZE)) {
        await this.upsertBatch(tx, batch);
      }
    });
  }

  private async upsertBatch(tx: DbTx, batch: Array<PendingArticle>): Promise<void> {
    const written = await tx
      .insert(articles)
      .values(batch.map((a) => a.row))
      .onConflictDoUpdate({
        target: [articles.hash, articles.feedId],
        set: overwriteSet,
        setWhere: changedWhere,
      })
      .returning({ id: articles.id, hash: articles.hash });

    if (written.length === 0) return;

    const enclosuresByHash = new Map(batch.map((a) => [a.row.hash, a.enclosures]));

    await tx.delete(enclosures).where(
      inArray(
        enclosures.articleId,
        written.map((w) => w.id),
      ),
    );

    const rows = written.flatMap(({ id, hash }) =>
      (enclosuresByHash.get(hash) ?? []).map((e) => ({
        articleId: id,
        url: e.url,
        size: e.size ?? null,
        mimeType: e.mimeType ?? null,
      })),
    );

    for (const encBatch of chunk(rows, BATCH_SIZE)) {
      await tx.insert(enclosures).values(encBatch);
    }
  }
}

function dedupeByHash(items: Array<ParsedItem>, feedId: string): Array<PendingArticle> {
  const byHash = new Map<string, PendingArticle>();

  for (const { article: incoming, enclosures: encs } of items) {
    const cleaned = cleanRaw(incoming);

    byHash.set(incoming.hash, {
      enclosures: encs,
      row: {
        feedId,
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
      },
    });
  }

  return [...byHash.values()];
}
