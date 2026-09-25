import { z } from 'zod';

export const discoverFeed = z.object({
  url: z.url(),
});

export type DiscoverFeed = z.infer<typeof discoverFeed>;

export const discoverOut = z.object({
  format: z.string(),
  title: z.string().min(1).max(255).nullable(),
  url: z.url().min(1).max(2048),
});

export type DiscoverOut = z.infer<typeof discoverOut>;
