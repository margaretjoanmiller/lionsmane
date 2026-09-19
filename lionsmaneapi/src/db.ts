import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';

import { relations } from './drizzle/relations.js';

export const db = drizzle(process.env.DATABASE_URL!, {
  relations,
  jit: true,
});

export type DB = typeof db;
export type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];
