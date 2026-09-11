import { Injectable } from '@nestjs/common';

import { type DB } from '@/db';
import { InjectDb } from '@/db/db.provider';
import { feeds } from '@/drizzle/schema';
import { User } from '@/lib/auth.js';

import { NewFeed } from './dto/newFeed.zod';

@Injectable()
export class FeedsService {
  constructor(@InjectDb() private readonly db: DB) {}
  async newFeed(user: User, body: NewFeed) {
    const f = await this.db.transaction(async (tx) => {
      const existing = await tx.query.feeds.findFirst({
        where: {
          url: body.url,
        },
      });

      if (existing == null) {
        const inserted = await tx.insert(feeds).values();
      }
    });
  }
}
