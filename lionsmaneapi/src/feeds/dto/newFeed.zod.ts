import { z } from 'zod';

export const newFeedSchema = z.object({
  url: z.url(),
  folderId: z.uuidv7().optional(),
});

export type NewFeed = z.infer<typeof newFeedSchema>;
