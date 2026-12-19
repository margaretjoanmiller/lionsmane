import { MikroORM } from '@mikro-orm/postgresql';

import { migrationsList } from './migrations-list.js';
import config from './mikro-orm.config.js';

const orm = await MikroORM.init({
  ...config,
  migrations: { ...config.migrations, migrationsList, snapshot: false },
});

try {
  const applied = await orm.migrator.up();
  console.log(`Applied ${applied.length} migration(s)`);
} finally {
  await orm.close();
}
