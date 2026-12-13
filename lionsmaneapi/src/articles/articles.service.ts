import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { pickBy } from 'remeda';
import { isDefined } from 'ts-extras';
import { PartialDeep } from 'type-fest';

import type { Database } from '../db/index.js';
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

// Large text blobs are loaded for a single article but left out of list pages.
const ARTICLE_LIST_EXCLUDE = [
  'rawContent',
  'readableHtml',
  'readableText',
  'fullArticleHtml',
  'fullArticleText',
] as const;

@Injectable()
export class ArticlesService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  private async getFeedsForUser(userId: string) {
    return this.db.query.subscriptions.findMany({
      where: {
        userId,
      },
      with: {
        feed: {
          columns: {
            id: true,
          },
        },
      },
    });
  }

  private async getFoldersForUser(userId: string) {
    return this.db.query.folders.findMany({
      where: {
        userId,
      },
    });
  }

  private stateFilter(status?: ArticleStatusFilter): FilterQuery<UserArticles> {
    switch (status) {
      case 'read':
        return { isRead: true };
      case 'starred':
        return { isStarred: true };
      case 'unread':
        return { isRead: false };
      default:
        return {};
    }
  }

  private articleCommon(article: UserArticles) {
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

  private toArticleOut(article: UserArticles): ArticleMinimal {
    return this.articleCommon(article);
  }

  private toArticleFull(article: UserArticles): ArticleOut {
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
    const search = await this.userArticleRepo.findByCursor({
      where: {
        user: userId,
        readableText: { $fulltext: query },
      },
      first: 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      exclude: ARTICLE_LIST_EXCLUDE,
    });
    return {
      articles: search.items.map((a) => this.toArticleOut(a as UserArticles)),
      cursor: search.hasNextPage ? search.endCursor : null,
    };
  }

  private async paginatedArticles(
    where: FilterQuery<UserArticles>,
    cursor?: string,
  ): Promise<ArticleList> {
    const result = await this.userArticleRepo.findByCursor({
      where,
      first: 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      exclude: ARTICLE_LIST_EXCLUDE,
    });

    return {
      articles: result.items.map((i) => this.toArticleOut(i as UserArticles)),
      cursor: result.hasNextPage ? result.endCursor : null,
    };
  }

  async getArticles(
    userId: string,
    opts: PartialDeep<GetArticlesOptions>,
  ): Promise<ArticleListResponse> {
    const { feedId, folderId, status, cursor } = opts;

    let scope: FilterQuery<UserArticles> = { user: userId };
    if (feedId) {
      const feedIds = await this.getFeedsForUser(userId);
      if (!feedIds.includes(feedId)) {
        throw new NotFoundException('Feed not found or subscribed to');
      }
      scope = { user: userId, feed: feedId };
    } else if (folderId) {
      const folderIds = await this.getFoldersForUser(userId);
      if (!folderIds.includes(folderId)) {
        throw new NotFoundException('Folder not found');
      }
      scope = { user: userId, folder: folderId };
    }

    return this.paginatedArticles({ $and: [scope, this.stateFilter(status)] }, cursor);
  }

  async getArticle(articleId: string, userId: string): Promise<ArticleOut> {
    const article = await this.userArticleRepo.findOneOrFail({
      id: articleId,
      user: userId,
    });

    return this.toArticleFull(article);
  }

  async changeArticleState(articleId: string, userId: string, updateBody: UpdateArticle) {
    await this.userArticleRepo.findOneOrFail({ id: articleId, user: userId }, { fields: ['id'] });

    const changes = pickBy(updateBody, isDefined);

    await this.em.upsert(
      UserArticleStates,
      {
        article: articleId,
        user: userId,
        ...changes,
      },
      {
        onConflictFields: ['user', 'article'],
        onConflictAction: 'merge',
      },
    );
  }
}
