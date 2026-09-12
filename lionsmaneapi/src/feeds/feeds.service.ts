import { Injectable } from '@nestjs/common';
// import { User } from '@/lib/auth.js';

// import { type DB } from '../db.js';
// import { InjectDb } from '../db/db.provider.js';
// import { feeds } from '../drizzle/schema.js';
// import { NewFeed } from './dto/newFeed.zod.js';

@Injectable()
export class FeedsService {
  // constructor(@InjectDb() private readonly db: DB) {}
  // async newFeed(user: User, body: NewFeed) {
  //   const f = await this.db.transaction(async (tx) => {
  //     const existing = await tx.query.feeds.findFirst({
  //       where: {
  //         url: body.url,
  //       },
  //     });
  //
  //     if (existing == null) {
  //       const inserted = await tx.insert(feeds).values();
  //     }
  //   });
  // }
}
