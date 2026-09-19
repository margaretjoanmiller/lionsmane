import { Body, Controller, Get, Param } from "@nestjs/common";
import { ApiResponse } from "@nestjs/swagger";
import { Session } from "@thallesp/nestjs-better-auth";
import z from "zod";
import type { SessionObject } from "../lib/auth.js";
import { ArticlesService, ArticleStatusFilter } from "./articles.service.js";
import { articleList } from "./articles.zod.js";
import { articleSchema, type UpdateArticle, updateArticleSchema } from "./dto/article.zod.js";
import { Patch } from "@nestjs/common";
import { Query } from "@nestjs/common";
import { ApiQuery } from "@nestjs/swagger";

@Controller("articles")
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @ApiResponse({
    status: 200,
    description: "Articles",
    standardSchema: articleList,
  })
  @ApiQuery({ name: "status", enum: ArticleStatusFilter, required: false })
  @ApiQuery({ name: "cursor", required: false })
  @ApiQuery({ name: "feedId", required: false })
  async getArticles(
    @Session() session: SessionObject,
    @Query("cursor", { schema: z.base64url().optional() }) cursor: string | undefined,
    @Query("feedId", { schema: z.uuidv7().optional() }) feedId: string | undefined,
    @Query("status") status: ArticleStatusFilter | undefined,
  ) {
    return this.articlesService.getArticles(session.user.id, {
      cursor,
      feedId,
      status,
    });
  }

  @Get(":id")
  @ApiResponse({
    status: 200,
    description: "Article",
    standardSchema: articleSchema,
  })
  async getArticle(
    @Session() session: SessionObject,
    @Param("id", { schema: z.uuidv7() }) id: string,
  ) {
    return this.articlesService.getArticle(id, session.user.id);
  }

  @Patch(":id")
  async updateArticle(
    @Session() session: SessionObject,
    @Param("id", { schema: z.uuidv7() }) id: string,
    @Body({ schema: updateArticleSchema }) body: UpdateArticle,
  ) {
    return this.articlesService.changeArticleState(id, session.user.id, body);
  }
}
