import { UseInterceptors } from '@nestjs/common';
import { Post } from '@nestjs/common';
import { StandardSchemaSerializerInterceptor } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { Body } from '@nestjs/common';
import { Get } from '@nestjs/common';
import { Query } from '@nestjs/common';
import { ParseBoolPipe } from '@nestjs/common';
import { DefaultValuePipe } from '@nestjs/common';
import { Session } from '@thallesp/nestjs-better-auth';

import { type SessionObject } from '../lib/auth.js';
import { type NewFeed, newFeedSchema } from './dto/newFeed.zod.js';
import { FeedsService } from './feeds.service.js';

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedService: FeedsService) {}

  @Get('')
  async getFeeds(
    @Session() session: SessionObject,
    @Query('foldered', new DefaultValuePipe(false), ParseBoolPipe) foldered:
      | boolean
      | undefined,
  ) {
    return this.feedService.getSubscriptions(session.user.id, { foldered });
  }

  @Post('')
  async newFeed(
    @Body({ schema: newFeedSchema }) body: NewFeed,
    @Session() session: SessionObject,
  ) {
    return await this.feedService.newFeed(body, session.user.id);
  }
}
