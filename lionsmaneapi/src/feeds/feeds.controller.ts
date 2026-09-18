import { UseInterceptors } from '@nestjs/common';
import { Post } from '@nestjs/common';
import { StandardSchemaSerializerInterceptor } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { Body } from '@nestjs/common';
import { Get } from '@nestjs/common';
import { Query } from '@nestjs/common';
import { ParseBoolPipe } from '@nestjs/common';
import { DefaultValuePipe } from '@nestjs/common';
import { Param } from '@nestjs/common';
import { Patch } from '@nestjs/common';
import { Session } from '@thallesp/nestjs-better-auth';
import { z } from 'zod';

import { type SessionObject } from '../lib/auth.js';
import { type NewFeed, newFeedSchema } from './dto/newFeed.zod.js';
import { type UpdateFeed, updateFeedSchema } from './dto/updateFeed.zod.js';
import { FeedsService } from './feeds.service.js';

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedService: FeedsService) {}

  @Get('')
  async getFeeds(
    @Session() session: SessionObject,
    @Query('foldered', new DefaultValuePipe(false), ParseBoolPipe) foldered: boolean | undefined,
  ) {
    return this.feedService.getSubscriptions(session.user.id, { foldered });
  }

  @Post('')
  async newFeed(@Body({ schema: newFeedSchema }) body: NewFeed, @Session() session: SessionObject) {
    return this.feedService.newFeed(body, session.user.id);
  }

  @Get(':id')
  async getFeed(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.feedService.getSubscription(id, session.user.id);
  }

  @Patch(':id')
  async updateFeed(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
    @Body({ schema: updateFeedSchema }) body: UpdateFeed,
  ) {
    return this.feedService.updateFeed(id, session.user.id, body.folderName);
  }
}
