import {
  Body,
  Controller,
  DefaultValuePipe,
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
  StandardSchemaSerializerInterceptor,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  FileInterceptor,
  type UploadedMultipartFile,
} from '@nestjs/platform-fastify/multipart';
import { Signal, Timeout } from '@nestjs/resilience';
import { ApiQuery, ApiResponse } from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import z from 'zod';

import { type SessionObject } from '../lib/auth.js';
import {
  type DiscoverFeed,
  discoverFeed,
  discoverOut,
} from './dto/discover.zod.js';
import { FeedOut, feedSchema } from './dto/feedOut.zod.js';
import { type NewFeed, newFeedSchema } from './dto/newFeed.zod.js';
import { type UpdateFeed, updateFeedSchema } from './dto/updateFeed.zod.js';
import { FeedDiscoverService } from './feed-discover.service.js';
import { FeedsService } from './feeds.service.js';

@UseInterceptors(StandardSchemaSerializerInterceptor)
@Timeout('5s')
@Controller('feeds')
export class FeedsController {
  constructor(
    private readonly feedService: FeedsService,
    private readonly discoverService: FeedDiscoverService,
  ) {}

  // OPML
  @Post('opml')
  @UseInterceptors(FileInterceptor('file'))
  uploadOpml(
    @Session() session: SessionObject,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 10000 })],
      }),
    )
    file: UploadedMultipartFile,
  ) {
    return this.feedService.importOpml(
      session.user.id,
      file.buffer!.toString()!,
    );
  }

  @Get('opml')
  async downloadOpml(@Session() session: SessionObject) {
    const buffer = await this.feedService.buildOpml(session.user.id);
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
    @Query('foldered', new DefaultValuePipe(false), ParseBoolPipe) foldered:
      | boolean
      | undefined,
  ): Promise<Array<FeedOut>> {
    return this.feedService.getSubscriptions(session.user.id, { foldered });
  }

  @Post('discover')
  @ApiResponse({
    status: 200,
    description: 'Discover feeds from url',
    standardSchema: z.array(discoverOut),
  })
  @SerializeOptions({ schema: discoverOut })
  discoverFeed(
    @Body({ schema: discoverFeed }) body: DiscoverFeed,
    @Signal() signal: AbortSignal,
  ) {
    return this.discoverService.discover(body.url, signal);
  }

  @Post('')
  @ApiResponse({
    status: 201,
    description: 'New feed',
    standardSchema: feedSchema,
  })
  async newFeed(
    @Body({ schema: newFeedSchema }) body: NewFeed,
    @Session() session: SessionObject,
    @Signal() signal: AbortSignal,
  ): Promise<FeedOut> {
    return await this.feedService.newFeed(body, session.user.id, signal);
  }

  @Get(':id')
  @ApiResponse({
    status: 201,
    description: 'Get feed',
    standardSchema: feedSchema,
  })
  @SerializeOptions({ schema: feedSchema })
  getFeed(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.feedService.getSubscription(id, session.user.id);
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
    return this.feedService.updateFeed(id, session.user.id, body.folderName);
  }

  @Delete(':id')
  deleteFeed(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.feedService.deleteSubscription(id, session.user.id);
  }
}
