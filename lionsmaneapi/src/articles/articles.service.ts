import {
  EntityManager,
  EntityRepository,
  FilterQuery,
  type Loaded,
  wrap,
} from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Injectable, NotFoundException } from '@nestjs/common';
import { pickBy } from 'remeda';
import { isDefined } from 'ts-extras';
import { PartialDeep } from 'type-fest';
import { Articles } from '../entities/Articles.js';
import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { UserArticleStates } from '../entities/UserArticleStates.js';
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

const ARTICLE_LIST_FIELDS = {
  populate: ['enclosuresCollection', 'articleStates', 'feedId'],
  exclude: [
    'fullArticleHtml',
    'fullArticleText',
    'readableHtml',
    'readableText',
    'rawContent',
  ],
} as const;

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    @InjectRepository(Articles)
    private readonly articleRepo: EntityRepository<Articles>,
    private readonly em: EntityManager,
  ) {}

  private async getFeedsForUser(userId: string) {
    const subscriptions = await this.subscriptionRepo.findAll({
      where: {
        user: userId,
      },
      populate: ['feed'],
      exclude: ['description'],
    });

    return subscriptions.map((s) => s.feed.id);
  }

  private async getFoldersForUser(userId: string) {
    const folders = await this.em.findAll(Folders, {
      where: {
        userId,
      },
      fields: ['id'],
    });

    return folders.map((f) => f.id);
  }

  private stateFilter(
    userId: string,
    status?: ArticleStatusFilter,
  ): FilterQuery<Articles> {
    switch (status) {
      case 'read':
        return { articleStates: { userId, isRead: true } };
      case 'starred':
        return { articleStates: { userId, isStarred: true } };
      case 'unread':
        // Include articles without an explicit read:true state for this user.
        return { articleStates: { $none: { userId, isRead: true } } };
      default:
        return {};
    }
  }

  private toArticleOut(
    article: Loaded<
      Articles,
      'enclosuresCollection' | 'articleStates' | 'feedId',
      never,
      | 'fullArticleText'
      | 'fullArticleHtml'
      | 'readableText'
      | 'readableHtml'
      | 'rawContent'
    >,
    userId: string,
  ): ArticleMinimal {
    const state = article.articleStates.find((c) => c.userId.id === userId);

    return {
      ...wrap(article).toObject(['articleStates', 'feedId']),
      isRead: state?.isRead ?? null,
      isStarred: state?.isStarred ?? null,
      isHidden: state?.isHidden ?? null,
      isBlurred: state?.isBlurred ?? null,
      contentWarning: state?.contentWarning ?? null,
      feedTitle: article.feedId.title,
      published: article.published?.toISOString(),
      updated: article.updated?.toISOString(),
    };
  }

  async searchArticles(
    query: string,
    userId: string,
    cursor: string | undefined,
  ): Promise<ArticleList> {
    const search = await this.articleRepo.findByCursor({
      where: {
        readableText: {
          $fulltext: query,
        },
        feedId: {
          subscriptions: {
            user: userId,
          },
        },
      },
      first: 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      populate: ARTICLE_LIST_FIELDS.populate,
      exclude: ARTICLE_LIST_FIELDS.exclude,
    });
    return {
      articles: search.items.map((a) => this.toArticleOut(a, userId)),
      cursor: search.hasNextPage ? search.endCursor : null,
    };
  }

  private async paginatedArticles(
    where: FilterQuery<Articles>,
    userId: string,
    cursor?: string,
  ): Promise<ArticleList> {
    const result = await this.articleRepo.findByCursor({
      where,
      first: 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      populate: ARTICLE_LIST_FIELDS.populate,
      exclude: ARTICLE_LIST_FIELDS.exclude,
    });

    return {
      articles: result.items.map((i) => this.toArticleOut(i, userId)),
      cursor: result.hasNextPage ? result.endCursor : null,
    };
  }

  async getArticles(
    userId: string,
    opts: PartialDeep<GetArticlesOptions>,
  ): Promise<ArticleListResponse> {
    const { feedId, folderId, status, cursor } = opts;

    let feedFilter: FilterQuery<Articles>;
    if (feedId) {
      const subscriptionCount = await this.subscriptionRepo.count({
        user: userId,
        feed: feedId,
      });

      if (subscriptionCount === 0) {
        throw new NotFoundException('Feed not found or subscribed to');
      }

      feedFilter = { feedId };
    } else if (folderId) {
      const folderCount = await this.em.count(Folders, {
        id: folderId,
        userId,
      });

      if (folderCount === 0) {
        throw new NotFoundException('Folder not found');
      }

      feedFilter = { feedId: { subscriptions: { user: userId, folderId } } };
    } else {
      feedFilter = { feedId: { subscriptions: { user: userId } } };
    }

    return this.paginatedArticles(
      { $and: [feedFilter, this.stateFilter(userId, status)] },
      userId,
      cursor,
    );
  }

  async getArticle(articleId: string, userId: string): Promise<ArticleOut> {
    const article = await this.articleRepo.findOneOrFail(
      {
        id: articleId,
        feedId: {
          subscriptions: {
            user: userId,
          },
        },
      },
      { populate: ['enclosuresCollection', 'articleStates', 'feedId'] },
    );
    const states = article.articleStates.find((c) => c.userId.id === userId);

    return {
      ...wrap(article).toObject(['articleStates', 'feedId']),
      isRead: states?.isRead ?? null,
      isStarred: states?.isStarred ?? null,
      isHidden: states?.isHidden ?? null,
      isBlurred: states?.isBlurred ?? null,
      contentWarning: states?.contentWarning ?? null,
      feedTitle: article.feedId.title,
      published: article.published?.toISOString(),
      updated: article.updated?.toISOString(),
    };
  }

  async changeArticleState(
    articleId: string,
    userId: string,
    updateBody: UpdateArticle,
  ) {
    const articleCount = await this.articleRepo.count({
      id: articleId,
      feedId: {
        subscriptions: {
          user: userId,
        },
      },
    });

    if (articleCount === 0) {
      throw new NotFoundException('Article not found');
    }

    const changes = pickBy(updateBody, isDefined);

    await this.em.upsert(
      UserArticleStates,
      {
        articleId: articleId,
        userId,
        ...changes,
      },
      {
        onConflictFields: ['userId', 'articleId'],
        onConflictAction: 'merge',
      },
    );
  }
}
