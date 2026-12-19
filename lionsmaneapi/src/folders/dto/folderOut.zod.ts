import { z } from 'zod';

export const folderSchema = z.object({
  id: z.uuidv7(),
  name: z.string(),
});

export type FolderOut = z.infer<typeof folderSchema>;
