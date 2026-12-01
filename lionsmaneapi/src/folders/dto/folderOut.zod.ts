import { z } from 'zod';

export const folderSchema = z.object({
  id: z.uuidv7(),
  name: z.string().min(2),
});

export type FolderOut = z.infer<typeof folderSchema>;
