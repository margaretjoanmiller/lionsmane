import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, getColumns, isNotNull, lt, or, type SQL, sql } from 'drizzle-orm';
import { pickBy } from 'remeda';
import { isDefined } from 'ts-extras';
import { PartialDeep } from 'type-fest';

import type { Database } from '../db/index.js';
import { articles, userArticles, userArticleStates } from '../db/schema.js';
import { createCursor, parseCursor } from '../lib/paging.js';
import {
  ArticleList,
  ArticleListResponse,
  ArticleMinimal,
  ArticleOut,
  UpdateArticle,
} from './dto/article.zod.js';

export enum ArticleStatusFilter {
  Read = 'read',
  Unread = 'unread',
  Starred = 'starred',
}

export interface GetArticlesOptions {
  feedId: string | undefined;
  folderId: string | undefined;
  status: ArticleStatusFilter | undefined;
  cursor: string | undefined;
}

const PAGE_SIZE = 10;

// Large text blobs are loaded for a single article but left out of list pages.
const {
  rawContent: _rawContent,
  readableHtml: _readableHtml,
  readableText: _readableText,
  fullArticleHtml: _fullArticleHtml,
  fullArticleText: _fullArticleText,
  ...listColumns
} = getColumns(userArticles);

type UserArticleRow = typeof userArticles.$inferSelect;
type UserArticleListRow = Pick<UserArticleRow, keyof typeof listColumns>;

@Injectable()
export class ArticlesService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  private stateFilter(status?: ArticleStatusFilter): SQL | undefined {
    switch (status) {
      case ArticleStatusFilter.Read:
        return eq(userArticles.isRead, true);
      case ArticleStatusFilter.Starred:
        return eq(userArticles.isStarred, true);
      case ArticleStatusFilter.Unread:
        return eq(userArticles.isRead, false);
      default:
        return undefined;
    }
  }

  // Rows that come after `cursor` in (published DESC, id DESC) order.
  private pageAfter(cursor: string | undefined): SQL | undefined {
    if (cursor) {
      const { id, published } = parseCursor(cursor);
      return or(
        lt(articles.published, published),
        and(eq(articles.published, published), lt(articles.id, id)),
      );
    }
    return undefined;
  }

  private articleCommon(article: UserArticleListRow) {
    return {
      id: article.id,
      title: article.title,
      url: article.url,
      hash: article.hash,
      description: article.description,
      feedTitle: article.feedTitle,
      isRead: article.isRead,
      isStarred: article.isStarred,
      isHidden: article.isHidden,
      isBlurred: article.isBlurred,
      contentWarning: article.contentWarning,
      keywords: article.keywords,
      published: article.published?.toISOString(),
      updated: article.updated?.toISOString(),
      categories: article.categories,
      authors: article.authors,
      image: article.image,
      imageAlt: article.imageAlt,
      media: article.media as unknown as ArticleMinimal['media'],
      itunes: article.itunes as unknown as ArticleMinimal['itunes'],
      youtube: article.youtube as unknown as ArticleMinimal['youtube'],
      enclosuresCollection: article.enclosures.map((e) => ({
        url: e.url,
        mimeType: e.mimeType,
        size: e.size,
      })),
    };
  }

  private toArticleOut(article: UserArticleListRow): ArticleMinimal {
    return this.articleCommon(article);
  }

  private toArticleFull(article: UserArticleRow): ArticleOut {
    return {
      ...this.articleCommon(article),
      rawContent: article.rawContent,
      readableHtml: article.readableHtml,
      readableText: article.readableText,
      fullArticleHtml: article.fullArticleHtml,
      fullArticleText: article.fullArticleText,
    };
  }

  async searchArticles(
    query: string,
    userId: string,
    cursor: string | undefined,
  ): Promise<ArticleList> {
    const matches = sql`to_tsvector('simple', ${userArticles.readableText}) @@ plainto_tsquery('simple', ${query})`;

    return this.paginatedArticles(and(eq(userArticles.userId, userId), matches), cursor);
  }

  private async paginatedArticles(where: SQL | undefined, cursor?: string): Promise<ArticleList> {
    const rows = await this.db
      .select(listColumns)
      .from(userArticles)
      .where(and(where, isNotNull(userArticles.published), this.pageAfter(cursor)))
      .orderBy(desc(userArticles.published), desc(userArticles.id))
      .limit(PAGE_SIZE + 1);

    const page = rows.slice(0, PAGE_SIZE);
    const last = page.at(-1);

    return {
      articles: page.map((row) => this.toArticleOut(row)),
      cursor:
        rows.length > PAGE_SIZE && last?.published ? createCursor(last.published, last.id) : null,
    };
  }

  async getArticles(
    userId: string,
    opts: PartialDeep<GetArticlesOptions>,
  ): Promise<ArticleListResponse> {
    const { feedId, folderId, status, cursor } = opts;

    let scope: SQL | undefined;
    if (feedId) {
      const subscription = await this.db.query.subscriptions.findFirst({
        where: { userId, feedId },
      });
      if (!subscription) {
        throw new NotFoundException('Feed not found or subscribed to');
      }
      scope = eq(userArticles.feedId, feedId);
    } else if (folderId) {
      const folder = await this.db.query.folders.findFirst({
        where: { id: folderId, userId },
      });
      if (!folder) {
        throw new NotFoundException('Folder not found');
      }
      scope = eq(userArticles.folderId, folderId);
    }

    return this.paginatedArticles(
      and(eq(userArticles.userId, userId), scope, this.stateFilter(status)),
      cursor,
    );
  }

  private async findUserArticle(articleId: string, userId: string): Promise<UserArticleRow> {
    const [article] = await this.db
      .select()
      .from(userArticles)
      .where(and(eq(userArticles.id, articleId), eq(userArticles.userId, userId)))
      .limit(1);

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  async getArticle(articleId: string, userId: string): Promise<ArticleOut> {
    return this.toArticleFull(await this.findUserArticle(articleId, userId));
  }

  async changeArticleState(articleId: string, userId: string, updateBody: UpdateArticle) {
    const [article] = await this.db
      .select({ id: userArticles.id })
      .from(userArticles)
      .where(and(eq(userArticles.id, articleId), eq(userArticles.userId, userId)))
      .limit(1);
    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const changes = pickBy(updateBody, isDefined);
    if (Object.keys(changes).length === 0) return;

    await this.db
      .insert(userArticleStates)
      .values({ articleId, userId, ...changes })
      .onConflictDoUpdate({
        target: [userArticleStates.userId, userArticleStates.articleId],
        set: changes,
      });
  }
}
