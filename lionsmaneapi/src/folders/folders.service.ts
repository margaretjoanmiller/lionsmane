import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray } from 'drizzle-orm';

import type { Database } from '../db/index.js';
import { folders, subscriptions } from '../db/schema.js';
import { serializeFeed } from '../feeds/feeds.utils.js';
import { FolderOut } from './dto/folderOut.zod.js';
import { NewFolder } from './dto/newFolder.zod.js';

@Injectable()
export class FoldersService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async getFolders(userId: string): Promise<Array<FolderOut>> {
    const folders = await this.db.query.folders.findMany({
      where: {
        userId,
      },
      columns: {
        userId: false,
      },
    });

    return folders;
  }

  async getFolder(id: string, userId: string): Promise<FolderOut> {
    const folder = await this.db.query.folders.findFirst({
      where: {
        id,
        userId,
      },
      columns: {
        userId: false,
      },
    });

    if (!folder) {
      throw new NotFoundException('Folder not found');
    }

    return folder;
  }

  async createFolder(userId: string, body: NewFolder): Promise<FolderOut> {
    const existingFolder = await this.db.query.folders.findFirst({
      where: {
        userId,
        name: body.name,
      },
    });

    if (existingFolder) {
      throw new BadRequestException('Folder already exists with that name');
    }

    const [folder] = await this.db
      .insert(folders)
      .values({
        userId,
        name: body.name,
      })
      .returning()
      .onConflictDoNothing();

    if (!folder) {
      throw new InternalServerErrorException('Could not create folder');
    }

    await this.db
      .update(subscriptions)
      .set({
        folderId: folder.id,
      })
      .where(and(inArray(subscriptions.feedId, body.feedIds)));

    return folder;
  }

  async deleteFolder(id: string, userId: string) {
    const folder = await this.db.query.folders.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!folder) {
      throw new BadRequestException('Folder does not exist');
    }

    await this.db
      .update(subscriptions)
      .set({
        folderId: null,
      })
      .where(and(eq(subscriptions.userId, userId), eq(subscriptions.folderId, id)));
  }
}
