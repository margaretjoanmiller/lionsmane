import { faker } from '@faker-js/faker';
import { EntityData } from '@mikro-orm/core';
import { Factory } from '@mikro-orm/seeder';

import { User } from '../../src/entities/auth/user.js';
import { Folders } from '../../src/entities/Folders.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';

export class FoldersFactory extends Factory<
  Folders,
  {
    user: EntityData<User>;
    sub: EntityData<Subscriptions>;
  }
> {
  model = Folders;

  definition({
    user,
    sub,
  }: {
    user: EntityData<User>;
    sub: EntityData<Subscriptions>;
  }): EntityData<Folders> {
    return {
      name: faker.string.sample({ min: 4, max: 100 }),
      user: user.id,
      subscriptionsCollection: [sub],
    };
  }
}
