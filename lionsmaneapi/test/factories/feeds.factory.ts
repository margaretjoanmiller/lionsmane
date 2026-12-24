import { faker } from '@faker-js/faker';
import { Factory } from '@mikro-orm/seeder';

import { Feeds } from '../../src/entities/Feeds.js';

export class FeedsFactory extends Factory<Feeds> {
  model = Feeds;

  definition(): Partial<Feeds> {
    return {
      title: faker.string.sample({ min: 4, max: 256 }),
      url: faker.internet.url(),
      siteUrl: faker.internet.url(),
      lastChecked: faker.date.recent(),
      categories: [],
    };
  }
}
