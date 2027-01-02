import { mikroOrmAdapter } from '@a77ay/better-auth-mikro-orm';
import { apiKey } from '@better-auth/api-key';
import { oauthProvider } from '@better-auth/oauth-provider';
import { passkey } from '@better-auth/passkey';
import type { MikroORM } from '@mikro-orm/core';
import { Mailer } from '@nestjs/mail';
import { UserSession } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { jwt, openAPI, twoFactor } from 'better-auth/plugins';

export const CLIENT_IP_HEADER = 'x-lionsmane-client-ip';

export const createAuth = (orm: MikroORM, mailer: Mailer) =>
  betterAuth({
    database: mikroOrmAdapter(orm),
    baseURL: process.env.HOST_URL || 'http://localhost:4000',
    disabledPaths: ['/token'],
    advanced: {
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
    },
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
    user: {
      changeEmail: {
        enabled: true,
        sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
          void mailer
            .send({
              to: user.email,
              subject: 'Approve email change',
              text: `Approve the change to ${newEmail}: ${url}`,
            })
            .catch((e) => {
              if (e instanceof Error)
                console.error(`Error sending confirmation email ${e.message}`);
            });
        },
      },
    },
    emailVerification: {
      sendVerificationEmail: async ({ user, url }) => {
        void mailer
          .send({
            to: user.email,
            subject: 'Verify your email address',
            text: `Click the link to verify your email: ${url}`,
          })
          .catch((e) => {
            if (e instanceof Error) console.error(`Error sending verification email ${e.message}`);
          });
      },
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
    },
    emailAndPassword: {
      enabled: true,
      sendResetPassword: async ({ user, url }) => {
        void mailer
          .send({
            to: user.email,
            subject: 'Reset your password',
            text: `Click the link to reset your password: ${url}`,
          })
          .catch((e) => {
            if (e instanceof Error)
              console.error(`Error sending password reset email ${e.message}`);
          });
      },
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
  });

export type Auth = ReturnType<typeof createAuth>;

export type User = Auth['$Infer']['Session']['user'];

export type SessionObject = UserSession<Auth>;
