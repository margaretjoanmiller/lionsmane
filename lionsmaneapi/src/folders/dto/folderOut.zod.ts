import { z } from 'zod';

export const folderSchema = z.object({
  id: z.uuidv7(),
  name: z.string().max(100),
});

export type FolderOut = z.infer<typeof folderSchema>;
