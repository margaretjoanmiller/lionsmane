import { z } from 'zod';

import { feedSchema } from '../../feeds/dto/feedOut.zod.js';

export const folderSchema = z.object({
  id: z.uuidv7(),
  name: z.string().min(2),
  feeds: z.array(feedSchema),
});

export type FolderOut = z.infer<typeof folderSchema>;
