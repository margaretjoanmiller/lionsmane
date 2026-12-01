import { z } from 'zod';

export const feedCountersSchema = z.object({
  unreads: z.record(z.uuidv7(), z.int().nonnegative()),
});

export type FeedCountersOut = z.infer<typeof feedCountersSchema>;
