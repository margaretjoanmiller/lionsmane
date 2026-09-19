import {
  EntityManager,
  EntityRepository,
  FilterQuery,
  wrap,
} from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PartialDeep } from 'type-fest';
import { Articles } from '../entities/Articles.js';
import { Feeds } from '../entities/Feeds.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { UserArticleStates } from '../entities/UserArticleStates.js';
import { UpdateArticle } from './articles.zod.js';
import { ArticleListResponse, ArticleOut } from './dto/article.zod.js';
export type ArticleStatus = 'read' | 'unread' | 'starred';

export interface GetArticlesOptions {
  feedId: string | undefined;
  status: ArticleStatus | undefined;
  cursor: string | undefined;
}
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
      exclude: ['description', 'folderId'],
    });

    return subscriptions.map((s) => s.feed.toObject().id);
  }

  private stateFilter(
    userId: string,
    status?: ArticleStatus,
  ): FilterQuery<Articles> {
    switch (status) {
      case 'read':
        return { articleStates: { userId, isRead: true } };
      case 'starred':
        return { articleStates: { userId, isStarred: true } };
      case 'unread':
        // "unread" means either an explicit isRead:false state, or no
        // state row exists yet for this user/article at all.
        return {
          $or: [
            { articleStates: { userId, isRead: false } },
            { articleStates: null },
          ],
        };
      case undefined:
        return {};
    }
  }

  private async paginatedArticles(
    where: FilterQuery<Articles>,
    userId: string,
    cursor?: string,
  ) {
    const result = await this.articleRepo.findByCursor({
      where,
      first: 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      populate: ['enclosuresCollection', 'articleStates', 'feedId'],
    });

    return {
      articles: result.items.map((i) => {
        const states = i.articleStates.find((c) => c.userId.id === userId);
        return {
          ...wrap(i).toObject(),
          ...states,
          feedTitle: i.feedId.title,
          published: i.published?.toISOString(),
          updated: i.updated?.toISOString(),
        };
      }),
      cursor: result.hasNextPage ? result.endCursor : null,
    };
  }

  async getArticles(
    userId: string,
    opts: PartialDeep<GetArticlesOptions>,
  ): Promise<ArticleListResponse> {
    const { feedId, status, cursor } = opts;

    let feedFilter: FilterQuery<Articles>;
    if (feedId) {
      const feedIds = await this.getFeedsForUser(userId);
      if (!feedIds.includes(feedId)) {
        throw new NotFoundException('Feed not found or subscribed to');
      }
      feedFilter = { feedId };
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
      ...wrap(article).toObject(),
      ...states,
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
    const article = await this.articleRepo.findOneOrFail({
      id: articleId,
      feedId: {
        subscriptions: {
          user: userId,
        },
      },
    });

    this.em.upsert(UserArticleStates, {
      articleId: article,
      userId,
      isStarred: updateBody.isStarred,
      isRead: updateBody.isRead,
      isHidden: false,
      isBlurred: false,
      contentWarning: null,
    });

    await this.em.flush();
  }
}
