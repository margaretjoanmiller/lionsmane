import { passkeyClient } from '@better-auth/passkey/client';
import { twoFactorClient } from 'better-auth/plugins';
import { createAuthClient } from 'better-auth/react';
export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_BASE_URL ?? 'http://localhost:4000',
  plugins: [twoFactorClient(), passkeyClient()],
});
