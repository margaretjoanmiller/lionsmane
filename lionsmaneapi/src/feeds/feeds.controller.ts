import { UseInterceptors } from '@nestjs/common';
import { Post } from '@nestjs/common';
import { StandardSchemaSerializerInterceptor } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { Body } from '@nestjs/common';
import { type UserSession } from '@thallesp/nestjs-better-auth';
import { Session } from '@thallesp/nestjs-better-auth';

import { auth } from '../lib/auth.js';
import { type NewFeed, newFeedSchema } from './dto/newFeed.zod.js';
import { FeedsService } from './feeds.service.js';

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedService: FeedsService) {}

  @Post('')
  async newFeed(
    @Body({ schema: newFeedSchema }) body: NewFeed,
    @Session() session: UserSession<typeof auth>,
  ) {
    const nf = await this.feedService.newFeed(body, session.user.id);
    return nf;
  }
}
