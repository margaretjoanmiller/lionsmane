import { MikroORM } from '@mikro-orm/postgresql';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';

import config from '../../src/mikro-orm.config.js';

export const TEMPLATE_DB = 'lion_template';

declare module 'vitest' {
  export interface ProvidedContext {
    postgres: { host: string; port: number; user: string; password: string };
  }
}

export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer('docker.io/postgres:18-alpine')
    .withDatabase(TEMPLATE_DB)
    .withTmpFs({ '/var/lib/postgresql': 'rw' })
    .start();

  const connection = {
    host: container.getHost(),
    port: container.getPort(),
    user: container.getUsername(),
    password: container.getPassword(),
  };

  const orm = await MikroORM.init({
    ...config,
    ...connection,
    dbName: TEMPLATE_DB,
    debug: false,
    preferTs: true,
    migrations: { ...config.migrations, snapshot: false },
  });
  await orm.migrator.up();
  await orm.close();

  project.provide('postgres', connection);

  return async () => {
    await container.stop();
  };
}
