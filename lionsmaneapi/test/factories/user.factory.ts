import { randomUUIDv7 } from 'node:crypto';

import { faker } from '@faker-js/faker';
import { Factory } from '@mikro-orm/seeder';

import { User } from '../../src/entities/auth/user.js';

export class UserFactory extends Factory<User> {
  model = User;

  definition(): Partial<User> {
    const date = faker.date.recent();
    return {
      id: randomUUIDv7(),
      name: faker.person.firstName(),
      email: faker.internet.email(),
      createdAt: date,
      updatedAt: date,
    };
  }
}
