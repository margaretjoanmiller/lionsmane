import { createClient } from '../client/client';

export const $client = createClient({
  baseUrl: import.meta.env.BASE_URL ?? 'http://0.0.0.0:4000',
  credentials: 'include',
});
