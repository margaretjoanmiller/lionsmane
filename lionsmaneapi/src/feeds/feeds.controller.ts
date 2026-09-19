import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from "@nestjs/common";
import { Session } from "@thallesp/nestjs-better-auth";
import z from "zod";
import { type SessionObject } from "../lib/auth.js";
import { type NewFeed, newFeedSchema } from "./dto/newFeed.zod.js";
import { type UpdateFeed, updateFeedSchema } from "./dto/updateFeed.zod.js";
import { FeedsService } from "./feeds.service.js";
import { feedSchema } from "./dto/feedOut.zod.js";
import { ApiResponse } from "@nestjs/swagger";
import { Delete } from "@nestjs/common";

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Controller("feeds")
export class FeedsController {
  constructor(private readonly feedService: FeedsService) {}

  @Get("")
  @ApiResponse({
    status: 200,
    description: "Feeds",
    standardSchema: z.array(feedSchema),
  })
  async getFeeds(
    @Session() session: SessionObject,
    @Query("foldered", new DefaultValuePipe(false), ParseBoolPipe) foldered: boolean | undefined,
  ) {
    return this.feedService.getSubscriptions(session.user.id, { foldered });
  }

  @Post("")
  @ApiResponse({
    status: 201,
    description: "New feed",
    standardSchema: feedSchema,
  })
  async newFeed(@Body({ schema: newFeedSchema }) body: NewFeed, @Session() session: SessionObject) {
    return await this.feedService.newFeed(body, session.user.id);
  }

  @Get(":id")
  @ApiResponse({
    status: 201,
    description: "Get feed",
    standardSchema: feedSchema,
  })
  async getFeed(
    @Session() session: SessionObject,
    @Param("id", { schema: z.uuidv7() }) id: string,
  ) {
    return this.feedService.getSubscription(id, session.user.id);
  }

  @Patch(":id")
  @ApiResponse({
    status: 204,
    description: "Update feed",
  })
  async updateFeed(
    @Session() session: SessionObject,
    @Param("id", { schema: z.uuidv7() }) id: string,
    @Body({ schema: updateFeedSchema }) body: UpdateFeed,
  ) {
    return this.feedService.updateFeed(id, session.user.id, body.folderName);
  }

  @Delete(":id")
  async deleteFeed(
    @Session() session: SessionObject,
    @Param("id", { schema: z.uuidv7() }) id: string,
  ) {
    return this.feedService.deleteSubscription(id, session.user.id);
  }
}
