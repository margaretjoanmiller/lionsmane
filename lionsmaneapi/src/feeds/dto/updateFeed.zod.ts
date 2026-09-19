import { z } from 'zod';

export const updateFeedSchema = z.object({
  folderName: z.string().min(2).nullable(),
});

export type UpdateFeed = z.infer<typeof updateFeedSchema>;
