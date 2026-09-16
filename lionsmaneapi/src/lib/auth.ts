import { apiKey } from '@better-auth/api-key';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { oauthProvider } from '@better-auth/oauth-provider';
import { passkey } from '@better-auth/passkey';
import { UserSession } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { jwt, openAPI, twoFactor } from 'better-auth/plugins';

import { db } from '../db.js';
import * as schema from '../drizzle/schema.js';

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  baseURL: process.env.HOST_URL || 'http://localhost:4000/',
  disabledPaths: ['/token'],
  plugins: [
    jwt(),
    twoFactor(),
    passkey(),
    apiKey(),
    oauthProvider({
      loginPage: '/sign-in',
      consentPage: '/consent',
      silenceWarnings: { oauthAuthServerConfig: true },
    }),
    openAPI(),
  ],
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: [process.env.HOST_FE || '', 'http://localhost:3000'],
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
});

export type User = typeof auth.$Infer.Session.user;

export type SessionObject = UserSession<typeof auth>;
