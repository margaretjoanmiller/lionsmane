import { NotFoundError } from '@mikro-orm/core';

import { User } from '../../src/entities/auth/user.js';
import { Feeds } from '../../src/entities/Feeds.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';
import { FoldersModule } from '../../src/folders/folders.module.js';
import { FoldersService } from '../../src/folders/folders.service.js';
import { createTestModule } from './create-test-module.js';

describe('FoldersService', () => {
  let ctx: Awaited<ReturnType<typeof createTestModule>>;
  let service: FoldersService;

  beforeEach(async () => {
    ctx = await createTestModule({ imports: [FoldersModule] });
    service = ctx.moduleRef.get(FoldersService);
  });

  afterEach(async () => {
    await ctx?.close();
  });

  async function seedSubscription(userId: string) {
    const em = ctx.orm.em.fork();
    const now = new Date();
    const user = em.create(User, {
      id: userId,
      name: userId,
      email: `${userId}@example.test`,
      createdAt: now,
      updatedAt: now,
    });
    const feed = em.create(Feeds, {
      title: 'Example',
      url: `https://example.test/${userId}.xml`,
      siteUrl: 'https://example.test',
      lastChecked: now,
      categories: [],
    });
    em.create(Subscriptions, { user, feed });
    await em.flush();
    return { feedId: feed.id, userId: user.id };
  }

  it('files the chosen subscriptions into a new folder', async () => {
    const { feedId } = await seedSubscription('alice');

    const folder = await ctx.inRequest(() =>
      service.createFolder('alice', { name: 'News', feedIds: [feedId] }),
    );

    const saved = await ctx.orm.em.fork().findOneOrFail(Subscriptions, { feed: feedId });
    expect(saved.folder?.id).toBe(folder.id);
  });

  it('deleteFolder', async () => {
    const { feedId: bFeed, userId: bUser } = await seedSubscription('bob');
    const { feedId: aFeed, userId: aUser } = await seedSubscription('alice');

    const folder = await ctx.inRequest(() =>
      service.createFolder('bob', { name: 'News', feedIds: [bFeed] }),
    );

    await ctx.inRequest(() => service.deleteFolder(folder.id, bUser));

    await expect(ctx.inRequest(() => service.getFolder(folder.id, bUser))).rejects.toThrow(
      NotFoundError,
    );

    const feed = await ctx.orm.em.fork().findOneOrFail(Subscriptions, { feed: aFeed, user: aUser });

    expect(feed).toBeDefined();
  });
});
