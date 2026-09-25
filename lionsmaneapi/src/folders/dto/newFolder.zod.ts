import { z } from 'zod';

export const newFolder = z.object({
  name: z.string().min(2),
  feedIds: z.array(z.uuidv7()),
});

export type NewFolder = z.infer<typeof newFolder>;
