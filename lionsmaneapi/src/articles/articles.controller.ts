import { Body, Controller, Get, Param } from "@nestjs/common";
import { ApiResponse } from "@nestjs/swagger";
import { Session } from "@thallesp/nestjs-better-auth";
import z from "zod";
import type { SessionObject } from "../lib/auth.js";
import { ArticlesService } from "./articles.service.js";
import { articleList } from "./articles.zod.js";
import { articleSchema, type UpdateArticle, updateArticleSchema } from "./dto/article.zod.js";
import { Patch } from "@nestjs/common";

@Controller("articles")
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @ApiResponse({
    status: 200,
    description: "Articles",
    standardSchema: articleList,
  })
  async getArticles(
    @Session() session: SessionObject,
    @Param("cursor", { schema: z.base64url().optional() }) cursor?: string,
  ) {
    return this.articlesService.getArticles(session.user.id, {
      cursor: cursor,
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
