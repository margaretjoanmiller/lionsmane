import { EntityRepository, FilterQuery } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, raw } from '@mikro-orm/postgresql';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { pickBy } from 'remeda';
import { isDefined } from 'ts-extras';
import { PartialDeep } from 'type-fest';

import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { UserArticles } from '../entities/UserArticles.js';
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
  length: number | undefined;
}

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    @InjectRepository(UserArticles)
    private readonly userArticleRepo: EntityRepository<UserArticles>,
    private readonly em: EntityManager,
  ) {}

  private async getFoldersForUser(userId: string) {
    const folders = await this.em.findAll(Folders, {
      where: {
        user: userId,
      },
      fields: ['id'],
    });

    return folders.map((f) => f.id);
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
      excerpt: article.excerpt,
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
    cursor?: string,
    length?: number,
  ): Promise<ArticleList> {
    if (length && length > 50) {
      throw new BadRequestException('You may only request 50 articles max');
    }

    const search = await this.userArticleRepo.findByCursor({
      where: {
        user: userId,
        // $fulltext only supports plainto_tsquery, which has no phrases or exclusions.
        [raw((alias) => `${alias}.search_vector @@ websearch_to_tsquery('simple', ?)`, [query])]:
          [],
      },
      first: length ?? 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      includeCount: false,
    });
    return {
      articles: search.items.map((a) => this.toArticleOut(a as UserArticles)),
      cursor: search.hasNextPage ? search.endCursor : null,
    };
  }

  private async paginatedArticles(
    where: FilterQuery<UserArticles>,
    cursor?: string,
    length?: number,
  ): Promise<ArticleList> {
    if (length && length > 50) {
      throw new BadRequestException('You may only request 50 articles max');
    }

    const result = await this.userArticleRepo.findByCursor({
      where,
      first: length ?? 10,
      ...(cursor ? { after: cursor } : {}),
      orderBy: { published: 'desc', id: 'desc' },
      includeCount: false,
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
    const { feedId, folderId, status, cursor, length } = opts;

    let scope: FilterQuery<UserArticles> = { user: userId };
    if (feedId) {
      await this.subscriptionRepo.findOneOrFail({
        user: userId,
        feed: feedId,
      });

      scope = { user: userId, feed: feedId };
    } else if (folderId) {
      const folderIds = await this.getFoldersForUser(userId);
      if (!folderIds.includes(folderId)) {
        throw new NotFoundException('Folder not found');
      }
      scope = { user: userId, folder: folderId };
    }

    return this.paginatedArticles({ $and: [scope, this.stateFilter(status)] }, cursor, length);
  }

  async getArticle(articleId: string, userId: string): Promise<ArticleOut> {
    const article = await this.userArticleRepo.findOneOrFail(
      {
        id: articleId,
        user: userId,
      },
      {
        populate: ['readableHtml', 'fullArticleHtml'],
      },
    );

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

  async markAllAsRead(userId: string, feedId?: string, folderId?: string) {
    if (feedId) {
      await this.subscriptionRepo.findOneOrFail({
        user: userId,
        feed: feedId,
      }); // throws 404 if feed not found
    }

    if (folderId) {
      await this.em.findOneOrFail(Folders, {
        id: folderId,
        user: userId,
      }); // throws 404 if folder not found
    }

    const unread = this.em
      .createQueryBuilder(UserArticles, 'ua')
      .select(['ua.user', 'ua.id', raw('true')])
      .where({
        user: userId,
        isRead: false,
        ...(feedId ? { feed: feedId } : {}),
        ...(folderId ? { folder: folderId } : {}),
      });

    await this.em
      .createQueryBuilder(UserArticleStates)
      .insertFrom(unread, { columns: ['user', 'article', 'isRead'] })
      .onConflict(['user', 'article'])
      .merge(['isRead'])
      .execute('run');
  }
}
