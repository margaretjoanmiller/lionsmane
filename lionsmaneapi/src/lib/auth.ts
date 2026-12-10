import { apiKey } from '@better-auth/api-key';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { oauthProvider } from '@better-auth/oauth-provider';
import { passkey } from '@better-auth/passkey';
import { UserSession } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { jwt, openAPI, twoFactor } from 'better-auth/plugins';

import { Database } from '../db/index.js';

export const createAuth = (db: Database) =>
  betterAuth({
    database: drizzleAdapter(db, {
      provider: 'pg',
    }),
    baseURL: process.env.HOST_URL || 'http://localhost:4000',
    disabledPaths: ['/token'],
    account: {
      encryptOAuthTokens: true,
    },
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
    trustedOrigins: [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      process.env.BACKEND_URL || 'http://localhost:4000',
    ],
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
    hooks: {},
    advanced: {
      database: {
        joins: true,
      },
    },
  });

export type Auth = ReturnType<typeof createAuth>;

export type User = Auth['$Infer']['Session']['user'];

export type SessionObject = UserSession<Auth>;
