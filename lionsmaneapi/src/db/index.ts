import 'dotenv/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';

import { relations } from './relations.js';

export type Database = NodePgDatabase<typeof relations>;

export const db: Database = drizzle(process.env.DATABASE_URL!, { relations });
