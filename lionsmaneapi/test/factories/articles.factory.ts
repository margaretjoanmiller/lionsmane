import { faker } from '@faker-js/faker';
import { Factory } from '@mikro-orm/seeder';

import { Articles } from '../../src/entities/Articles.js';
import { hashSource } from '../../src/feeds/feeds.utils.js';

export class ArticlesFactory extends Factory<Articles> {
  model = Articles;

  definition(): Partial<Articles> {
    const rawContent = faker.string.sample({ min: 25, max: 256 }); // we can store more but eh, let's keep the tests slim
    return {
      title: faker.string.sample({ min: 4, max: 256 }),
      published: faker.date.recent(),
      rawContent,
      hash: hashSource(rawContent),
    };
  }
}
