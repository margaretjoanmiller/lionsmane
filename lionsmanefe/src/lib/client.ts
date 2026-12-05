import type { CreateClientConfig } from '../client/client';

export const createClientConfig: CreateClientConfig = (config) => ({
  ...config,
  baseUrl: import.meta.env.VITE_BASE_URL ?? 'http://localhost:4000',
  credentials: 'include',
});
