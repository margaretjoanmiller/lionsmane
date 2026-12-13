import { randomUUIDv7 } from 'node:crypto';

import { db } from '../../test/setup.js';
import { feeds, subscriptions, user } from '../db/schema.js';
import { FoldersService } from './folders.service.js';

describe('FolderService', () => {
  let folderService: FoldersService;

  beforeEach(async () => {
    folderService = new FoldersService(db);
  });

  it('is defined', () => {
    expect(folderService).toBeDefined();
  });

  it("creates folders and doesn't override other user subs", async () => {
    const [u1] = await db
      .insert(user)
      .values({
        id: randomUUIDv7().toString(),
        name: 'Tweedle Dee',
        email: 'dee@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    const [u2] = await db
      .insert(user)
      .values({
        id: randomUUIDv7().toString(),
        name: 'Tweedle Dum',
        email: 'dum@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    const [dummyFeed] = await db
      .insert(feeds)
      .values({
        title: 'Cool feed',
        url: 'https://example.com/feed.xml',
        siteUrl: 'https://example.com',
        lastChecked: new Date(),
        categories: [],
      })
      .returning();

    if (!u1 || !u2 || !dummyFeed) {
      throw new Error('Could not create the test users or dummy feed');
    }

    await db.insert(subscriptions).values([
      {
        userId: u1.id,
        feedId: dummyFeed.id,
      },
      {
        userId: u2.id,
        feedId: dummyFeed.id,
      },
    ]);

    const folder = await folderService.createFolder(u1.id, {
      name: 'Cool feeds',
      feedIds: [dummyFeed.id],
    });

    const u1Sub = await db.query.subscriptions.findFirst({
      where: { userId: u1.id, feedId: dummyFeed.id },
    });

    expect(u1Sub?.folderId).toBe(folder.id);

    const u2Sub = await db.query.subscriptions.findFirst({
      where: {
        userId: u2.id,
        feedId: dummyFeed.id,
      },
    });

    expect(u2Sub?.folderId).toBeNull();
  });
});
