import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseBoolPipe,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  SerializeOptions,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, type UploadedMultipartFile } from '@nestjs/platform-fastify/multipart';
import { Signal, Timeout } from '@nestjs/resilience';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Session } from '@thallesp/nestjs-better-auth';
import { z } from 'zod';

import { type SessionObject } from '../lib/auth.js';
import { type DiscoverFeed, discoverFeed, discoverOut } from './dto/discover.zod.js';
import { type FeedCountersOut, feedCountersSchema } from './dto/feedCounters.zod.js';
import { type FeedOut, feedSchema } from './dto/feedOut.zod.js';
import { type NewFeed, newFeedSchema } from './dto/newFeed.zod.js';
import { type UpdateFeed, updateFeedSchema } from './dto/updateFeed.zod.js';
import { FeedDiscoverService } from './feed-discover.service.js';
import { FeedSubscriptionService } from './feed-subscription.service.js';
import { MAX_OPML_BYTES } from './feeds.utils.js';

@Controller('feeds')
export class FeedsController {
  constructor(
    private readonly subscriptionService: FeedSubscriptionService,
    private readonly discoverService: FeedDiscoverService,
  ) {}

  // OPML
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @Post('opml')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_OPML_BYTES } }))
  uploadOpml(
    @Session() session: SessionObject,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: MAX_OPML_BYTES })],
      }),
    )
    file: UploadedMultipartFile,
  ) {
    return this.subscriptionService.importOpml(session.user.id, file.buffer!.toString()!);
  }

  @Get('opml')
  async downloadOpml(@Session() session: SessionObject) {
    const buffer = await this.subscriptionService.buildOpml(session.user.id);
    return new StreamableFile(buffer, {
      type: 'text/x-opml',
      disposition: 'attachment; filename="export.opml"',
    });
  }

  @Get('')
  @ApiResponse({
    status: 200,
    description: 'Feeds',
    standardSchema: z.array(feedSchema),
  })
  @ApiQuery({
    name: 'foldered',
    type: 'boolean',
    description: 'Display orphaned feeds or feeds in folders',
    required: false,
  })
  @SerializeOptions({ schema: feedSchema })
  getFeeds(
    @Session() session: SessionObject,
    @Query('foldered', new ParseBoolPipe({ optional: true }))
    foldered?: boolean,
  ): Promise<Array<FeedOut>> {
    return this.subscriptionService.getSubscriptions(session.user.id, {
      foldered,
    });
  }

  @Get('counts')
  @ApiResponse({
    status: 200,
    description: 'Feed unread counters',
    standardSchema: feedCountersSchema,
  })
  @SerializeOptions({ schema: feedCountersSchema })
  feedCounts(@Session() session: SessionObject): Promise<FeedCountersOut> {
    return this.subscriptionService.unreadsOut(session.user.id);
  }

  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Timeout('30s')
  @Post('discover')
  @ApiResponse({
    status: 200,
    description: 'Discover feeds from url',
    standardSchema: z.array(discoverOut),
  })
  @ApiBadRequestResponse({
    description: 'Invalid URL or URL contains no feeds',
  })
  @SerializeOptions({ schema: discoverOut })
  discoverFeed(@Body({ schema: discoverFeed }) body: DiscoverFeed, @Signal() signal: AbortSignal) {
    return this.discoverService.discover(body.url, signal);
  }

  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Timeout('30s')
  @Post('')
  @ApiResponse({
    status: 201,
    description: 'New feed',
    standardSchema: feedSchema,
  })
  @SerializeOptions({ schema: feedSchema })
  async newFeed(
    @Body({ schema: newFeedSchema }) body: NewFeed,
    @Session() session: SessionObject,
    @Signal() signal: AbortSignal,
  ): Promise<FeedOut> {
    return await this.subscriptionService.subscribe(body, session.user.id, signal);
  }

  @Get(':id')
  @ApiResponse({
    status: 201,
    description: 'Get feed',
    standardSchema: feedSchema,
  })
  @SerializeOptions({ schema: feedSchema })
  getFeed(@Session() session: SessionObject, @Param('id', { schema: z.uuidv7() }) id: string) {
    return this.subscriptionService.getSubscription(id, session.user.id);
  }

  @Patch(':id')
  @ApiResponse({
    status: 204,
    description: 'Update feed',
  })
  @HttpCode(204)
  updateFeed(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
    @Body({ schema: updateFeedSchema }) body: UpdateFeed,
  ) {
    return this.subscriptionService.updateFeed(id, session.user.id, body.folderName);
  }

  @Delete(':id')
  deleteFeed(@Session() session: SessionObject, @Param('id', { schema: z.uuidv7() }) id: string) {
    return this.subscriptionService.deleteSubscription(id, session.user.id);
  }
}
