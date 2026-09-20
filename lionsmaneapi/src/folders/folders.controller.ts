import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import { z } from 'zod';
import type { SessionObject } from '../lib/auth.js';
import { folderSchema } from './dto/folderOut.zod.js';
import { FoldersService } from './folders.service.js';

@Controller('folders')
export class FoldersController {
  constructor(private readonly folderService: FoldersService) {}

  @Get()
  @ApiResponse({
    status: 200,
    description: 'Folder list',
    standardSchema: z.array(folderSchema),
  })
  async getFolders(@Session() session: SessionObject) {
    return this.folderService.getFolders(session.user.id);
  }

  @Get(':id')
  @ApiResponse({
    status: 200,
    description: 'Folder',
    standardSchema: folderSchema,
  })
  async getFolder(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.folderService.getFolder(id, session.user.id);
  }

  @Delete(':id')
  @ApiResponse({
    status: 204,
  })
  async deleteFolder(
    @Session() session: SessionObject,
    @Param('id', { schema: z.uuidv7() }) id: string,
  ) {
    return this.folderService.deleteFolder(id, session.user.id);
  }
}
