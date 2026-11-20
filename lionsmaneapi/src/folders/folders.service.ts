import { EntityManager, EntityRepository, wrap } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Injectable } from '@nestjs/common';

import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { serializeFeed } from '../feeds/feeds.utils.js';
import { FolderOut } from './dto/folderOut.zod.js';
import { NewFolder } from './dto/newFolder.zod.js';

@Injectable()
export class FoldersService {
  constructor(
    // // @InjectRepository(Feeds)
    // // private readonly feedRepo: EntityRepository<Feeds>,
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    @InjectRepository(Folders)
    private readonly folderRepo: EntityRepository<Folders>,
    private readonly em: EntityManager,
  ) {}

  async getFolders(userId: string): Promise<Array<FolderOut>> {
    const folders = await this.folderRepo.findAll({
      where: {
        userId,
      },
      populate: ['subscriptionsCollection.feed'],
    });

    return folders.map((f) => {
      const { subscriptionsCollection, ...folder } = f;

      return {
        ...wrap(folder).toObject(),
        feeds: subscriptionsCollection.map((s) => serializeFeed(s)),
      };
    });
  }

  async getFolder(id: string, userId: string): Promise<FolderOut> {
    const { subscriptionsCollection, ...folder } =
      await this.folderRepo.findOneOrFail(
        {
          id,
          userId,
        },
        {
          populate: ['subscriptionsCollection.feed'],
        },
      );

    return {
      ...folder,
      feeds: subscriptionsCollection.map(serializeFeed),
    };
  }

  async createFolder(userId: string, body: NewFolder): Promise<FolderOut> {
    const subs = await this.subscriptionRepo.find(
      {
        feed: {
          $in: body.feedIds,
        },
        user: userId,
      },
      {
        populate: ['feed'],
      },
    );
    const newFolder = this.folderRepo.create({
      name: body.name,
      userId,
      subscriptionsCollection: subs,
    });

    await this.em.flush();

    return {
      ...newFolder,
      feeds: subs.map(serializeFeed),
    };
  }

  async deleteFolder(id: string, userId: string) {
    const folder = await this.folderRepo.findOneOrFail({
      id,
      userId,
    });

    folder.subscriptionsCollection.removeAll();
    await this.em.flush();

    await this.folderRepo.nativeDelete({
      id,
      userId,
    });
  }
}
