import { z } from 'zod';

export const newFeedSchema = z.object({
  url: z.url(),
  folderName: z.string().min(2).max(100).nullish(),
});

export type NewFeed = z.infer<typeof newFeedSchema>;
