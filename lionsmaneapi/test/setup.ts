import { fileURLToPath } from 'node:url';

import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { afterAll, beforeEach } from 'vitest';

import type { Database } from '../src/db/index.js';
import { relations } from '../src/db/relations.js';

const postgresContainer = await new PostgreSqlContainer('groonga/pgroonga:4.1.0-alpine-18')
  .withDatabase('test_db')
  .withUsername('test_user')
  .withPassword('test_password')
  .start();

const connectionString = postgresContainer.getConnectionUri();
process.env.DATABASE_URL = connectionString;
process.env.QUEUE_DATABASE_URL = connectionString;

export const pool = new Pool({ connectionString });
export const db: Database = drizzle({ client: pool, relations });

await migrate(db, {
  migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)),
});

afterAll(async () => {
  await pool.end();
  if (postgresContainer) await postgresContainer.stop();
});

// Reset database state between tests
beforeEach(async () => {
  const { rows } = await pool.query<{ name: string }>(
    `select quote_ident(tablename) as name from pg_tables where schemaname = 'public'`,
  );
  await pool.query(`TRUNCATE ${rows.map((r) => r.name).join(', ')} RESTART IDENTITY CASCADE`);
});
