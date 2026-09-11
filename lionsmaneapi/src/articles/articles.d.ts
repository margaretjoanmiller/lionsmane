import { articles } from '@/drizzle/schema';

export type NewArticle = typeof articles.$inferInsert;
