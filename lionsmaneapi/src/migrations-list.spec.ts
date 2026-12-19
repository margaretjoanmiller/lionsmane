import { readdirSync } from 'node:fs';

import { migrationsList } from './migrations-list.js';

describe('migrationsList', () => {
  it('lists every migration file in order', () => {
    const files = readdirSync(new URL('./migrations', import.meta.url))
      .filter((file) => file.endsWith('.ts'))
      .map((file) => file.replace(/\.ts$/, ''))
      .toSorted();

    expect(migrationsList.map(({ name }) => name)).toEqual(files);
    expect(migrationsList.map((migration) => migration.class.name)).toEqual(files);
  });
});
