import { z } from 'zod';

export const discoverFeed = z.object({
  url: z.url(),
});

export type DiscoverFeed = z.infer<typeof discoverFeed>;

export const discoverOut = z.object({
  format: z.string(),
  title: z.string().nullable(),
  url: z.string(),
});

export type DiscoverOut = z.infer<typeof discoverOut>;
