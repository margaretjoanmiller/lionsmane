import { Controller, Get, Param } from '@nestjs/common';
import { Session } from '@thallesp/nestjs-better-auth';
import z from 'zod';
import type { SessionObject } from '../lib/auth.js';
import { ArticlesService } from './articles.service.js';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  async getArticles(
    @Session() session: SessionObject,
    @Param('cursor', { schema: z.base64url().optional() }) cursor?: string,
  ) {
    return this.articlesService.getArticles(session.user.id, {
      cursor: cursor,
    });
  }
}
