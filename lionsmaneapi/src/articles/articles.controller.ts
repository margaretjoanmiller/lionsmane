import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  SerializeOptions,
} from '@nestjs/common';
import { ApiQuery, ApiResponse } from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import { z } from 'zod';

import type { SessionObject } from '../lib/auth.js';
import { ArticleStatusFilter, ArticlesService } from './articles.service.js';
import {
  articleList,
  articleSchema,
  type UpdateArticle,
  updateArticleSchema,
} from './dto/article.zod.js';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @ApiResponse({
    status: 200,
    description: 'Articles',
    standardSchema: articleList,
  })
  @ApiQuery({ name: 'status', enum: ArticleStatusFilter, required: false })
  @ApiQuery({ name: 'cursor', required: false })
  @ApiQuery({ name: 'feedId', required: false })
  @ApiQuery({ name: 'folderId', required: false })
  @ApiQuery({ name: 'length', required: false })
  @SerializeOptions({ schema: articleList })
  async getArticles(
    @Session() session: SessionObject,
    @Query('cursor', { schema: z.base64url().optional() }) cursor: string | undefined,
    @Query('feedId', { schema: z.uuidv7().optional() }) feedId: string | undefined,
    @Query('folderId', { schema: z.uuidv7().optional() }) folderId: string | undefined,
    @Query('length', { schema: z.coerce.number().int().min(1).max(50).optional() }) length:
      | number
      | undefined,
    @Query('status', { schema: z.enum(ArticleStatusFilter).optional() }) status:
      | ArticleStatusFilter
      | undefined,
  ) {
    return this.articlesService.getArticles(session.user.id, {
      cursor,
      feedId,
      folderId,
      status,
      length,
    });
  }

  @Get('search')
  @ApiResponse({
    status: 200,
    description: 'Articles search',
    standardSchema: articleList,
  })
  @ApiQuery({ name: 'q' })
  @ApiQuery({ name: 'cursor', required: false })
  @ApiQuery({ name: 'length', required: false })
  @SerializeOptions({ schema: articleList })
  async searchArticles(
    @Session() session: SessionObject,
    @Query('q', { schema: z.string().min(2) }) query: string,
    @Query('cursor', { schema: z.base64url().optional() }) cursor: string | undefined,
    @Query('length', { schema: z.coerce.number().int().min(1).max(50).optional() }) length:
      | number
      | undefined,
  ) {
    return this.articlesService.searchArticles(query, session.user.id, cursor, length);
  }

  @Get(':id')
  @ApiResponse({
    status: 200,
    description: 'Article',
    standardSchema: articleSchema,
  })
  @SerializeOptions({ schema: articleSchema })
  async getArticle(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.articlesService.getArticle(id, session.user.id);
  }

  @Patch(':id')
  async updateArticle(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
    @Body({ schema: updateArticleSchema }) body: UpdateArticle,
  ) {
    return this.articlesService.changeArticleState(id, session.user.id, body);
  }

  @Post('mark-all-read')
  @ApiResponse({
    status: 204,
  })
  @HttpCode(204)
  @ApiQuery({ name: 'feedId', required: false })
  @ApiQuery({ name: 'folderId', required: false })
  async markAllAsRead(
    @Session() session: SessionObject,
    @Query('feedId', { schema: z.uuidv7().optional() }) feedId: string | undefined,
    @Query('folderId', { schema: z.uuidv7().optional() }) folderId: string | undefined,
  ) {
    return this.articlesService.markAllAsRead(session.user.id, feedId, folderId);
  }
}
