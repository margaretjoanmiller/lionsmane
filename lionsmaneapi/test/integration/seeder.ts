import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';

import { ArticlesFactory } from '../factories/articles.factory.js';
import { FeedsFactory } from '../factories/feeds.factory.js';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const feeds = await new FeedsFactory(em).create(3);

    new ArticlesFactory(em)
      .each((art) => {
        art.feed = feeds.at(0)!;
      })
      .make(10);

    new ArticlesFactory(em)
      .each((art) => {
        art.feed = feeds.at(1)!;
      })
      .make(11);

    new ArticlesFactory(em)
      .each((art) => {
        art.feed = feeds.at(2)!;
      })
      .make(12);
  }
}
