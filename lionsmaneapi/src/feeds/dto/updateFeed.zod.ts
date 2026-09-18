import z from 'zod';

export const updateFeedSchema = z.object({
  folderName: z.string().nullable(),
});

export type UpdateFeed = z.infer<typeof updateFeedSchema>;
