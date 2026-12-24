import 'dotenv/config';
import { Migrator } from '@mikro-orm/migrations';
import { defineConfig, InferKyselyDB } from '@mikro-orm/postgresql';
import { SeedManager } from '@mikro-orm/seeder';

import { AppliedRules, AppliedRulesSchema } from './entities/AppliedRules.js';
import { Articles, ArticlesSchema } from './entities/Articles.js';
import { Account } from './entities/auth/account.js';
import { Apikey } from './entities/auth/apikey.js';
import { Jwks } from './entities/auth/jwks.js';
import { OauthAccessToken } from './entities/auth/oauth-access-token.js';
import { OauthClientAssertion } from './entities/auth/oauth-client-assertion.js';
import { OauthClientResource } from './entities/auth/oauth-client-resource.js';
import { OauthClient } from './entities/auth/oauth-client.js';
import { OauthConsent } from './entities/auth/oauth-consent.js';
import { OauthRefreshToken } from './entities/auth/oauth-refresh-token.js';
import { OauthResource } from './entities/auth/oauth-resource.js';
import { Passkey } from './entities/auth/passkey.js';
import { Session } from './entities/auth/session.js';
import { TwoFactor } from './entities/auth/two-factor.js';
import { User } from './entities/auth/user.js';
import { Verification } from './entities/auth/verification.js';
import { Enclosures, EnclosuresSchema } from './entities/Enclosures.js';
import { Feeds, FeedsSchema } from './entities/Feeds.js';
import { FeedUnreadCounts } from './entities/FeedUnreadCounts.js';
import { Folders, FoldersSchema } from './entities/Folders.js';
import { Subscriptions, SubscriptionsSchema } from './entities/Subscriptions.js';
import { UserArticles } from './entities/UserArticles.js';
import { UserArticleStates, UserArticleStatesSchema } from './entities/UserArticleStates.js';
import { UserFilters, UserFiltersSchema } from './entities/UserFilters.js';

export default defineConfig({
  multipleStatements: true,
  extensions: [Migrator, SeedManager],
  entities: [
    User,
    Session,
    Account,
    Verification,
    Apikey,
    Jwks,
    OauthClient,
    OauthClientAssertion,
    OauthConsent,
    OauthRefreshToken,
    OauthAccessToken,
    OauthResource,
    OauthClientResource,
    Passkey,
    TwoFactor,
    Feeds,
    Articles,
    AppliedRules,
    Enclosures,
    Folders,
    Subscriptions,
    UserArticleStates,
    UserFilters,
    FeedUnreadCounts,
    UserArticles,
  ],
  host: process.env.POSTGRES_HOST,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  dbName: process.env.POSTGRES_DB_MAIN,
  debug: process.env.NODE_ENV !== 'production',
  migrations: {
    path: 'dist/migrations',
    pathTs: 'src/migrations',
  },
});

export const kyselyPluginOptions = {
  tableNamingStrategy: 'entity',
  columnNamingStrategy: 'property',
  convertValues: true,
} as const;

export type KyDatabase = InferKyselyDB<
  | typeof User
  | typeof Session
  | typeof Account
  | typeof Verification
  | typeof Apikey
  | typeof Jwks
  | typeof OauthClient
  | typeof OauthClientAssertion
  | typeof OauthConsent
  | typeof OauthRefreshToken
  | typeof OauthAccessToken
  | typeof OauthResource
  | typeof OauthClientResource
  | typeof Passkey
  | typeof TwoFactor
  | typeof FeedsSchema
  | typeof ArticlesSchema
  | typeof AppliedRulesSchema
  | typeof EnclosuresSchema
  | typeof FoldersSchema
  | typeof SubscriptionsSchema
  | typeof UserArticleStatesSchema
  | typeof UserFiltersSchema,
  typeof kyselyPluginOptions
>;
