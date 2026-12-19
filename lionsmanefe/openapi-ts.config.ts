import { defineConfig } from '@hey-api/openapi-ts';

// Shared by the Vite plugin (vite.config.ts) and the `openapi-ts` CLI (`pnpm gen:api`).
export default defineConfig({
  input: {
    path: './api-1.json',
  },
  output: 'src/client',
  plugins: [
    {
      name: '@hey-api/client-fetch',
      runtimeConfigPath: './src/lib/client.ts',
    },
    { name: '@tanstack/react-query', queryKeys: true },
    'zod',
  ],
});
