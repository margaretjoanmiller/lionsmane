import { z } from 'zod';

export const newFolder = z.object({
  name: z.string().min(2).max(100),
  feedIds: z.array(z.uuidv7()),
});

export type NewFolder = z.infer<typeof newFolder>;
