import { EntityData } from '@mikro-orm/core';
import { Factory } from '@mikro-orm/seeder';

import { User } from '../../src/entities/auth/user.js';
import { Feeds } from '../../src/entities/Feeds.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';

export class SubscriptionsFactory extends Factory<
  Subscriptions,
  {
    user: EntityData<User>;
    feed: EntityData<Feeds>;
  }
> {
  model = Subscriptions;

  definition({
    user,
    feed,
  }: {
    user: EntityData<User>;
    feed: EntityData<Feeds>;
  }): EntityData<Subscriptions> {
    return {
      user,
      feed,
    };
  }
}
