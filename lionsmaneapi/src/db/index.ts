import 'dotenv/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';

import { relations } from './relations.js';

export type Database = NodePgDatabase<typeof relations>;
export type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const db: Database = drizzle(process.env.DATABASE_URL!, { relations });
