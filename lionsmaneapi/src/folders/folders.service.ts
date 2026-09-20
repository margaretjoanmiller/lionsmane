import { EntityManager, EntityRepository } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Injectable } from '@nestjs/common';
import { populate } from 'dotenv';
import { Feeds } from '../entities/Feeds.js';
import { Folders } from '../entities/Folders.js';
import { Subscriptions } from '../entities/Subscriptions.js';
import { FolderOut } from './dto/folderOut.zod.js';

@Injectable()
export class FoldersService {
  constructor(
    // // @InjectRepository(Feeds)
    // // private readonly feedRepo: EntityRepository<Feeds>,
    // @InjectRepository(Subscriptions)
    // private readonly subscriptionRepo: EntityRepository<Subscriptions>,
    @InjectRepository(Folders)
    private readonly folderRepo: EntityRepository<Folders>,
    private readonly em: EntityManager,
  ) {}

  async getFolders(userId: string): Promise<Array<FolderOut>> {
    return this.folderRepo.findAll({
      where: {
        userId,
      },
    });
  }

  async getFolder(id: string, userId: string) {
    return this.folderRepo.findOneOrFail({
      id,
      userId,
    });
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
