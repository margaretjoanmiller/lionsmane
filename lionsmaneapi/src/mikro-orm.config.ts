import 'dotenv/config';
import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import { AppliedRules } from './entities/AppliedRules.js';
import { Articles } from './entities/Articles.js';
import { Account } from './entities/auth/account.js';
import { Apikey } from './entities/auth/apikey.js';
import { Jwks } from './entities/auth/jwks.js';
import { OauthAccessToken } from './entities/auth/oauth-access-token.js';
import { OauthClient } from './entities/auth/oauth-client.js';
import { OauthClientAssertion } from './entities/auth/oauth-client-assertion.js';
import { OauthClientResource } from './entities/auth/oauth-client-resource.js';
import { OauthConsent } from './entities/auth/oauth-consent.js';
import { OauthRefreshToken } from './entities/auth/oauth-refresh-token.js';
import { OauthResource } from './entities/auth/oauth-resource.js';
import { Passkey } from './entities/auth/passkey.js';
import { Session } from './entities/auth/session.js';
import { TwoFactor } from './entities/auth/two-factor.js';
import { User } from './entities/auth/user.js';
import { Verification } from './entities/auth/verification.js';
import { Enclosures } from './entities/Enclosures.js';
import { Feeds } from './entities/Feeds.js';
import { Folders } from './entities/Folders.js';
import { Subscriptions } from './entities/Subscriptions.js';
import { UserArticleStates } from './entities/UserArticleStates.js';
import { UserFilters } from './entities/UserFilters.js';

export default defineConfig({
  multipleStatements: true,
  extensions: [Migrator],
  discovery: {
    // we need to disable validation for no entities, due to the entity generation
    warnWhenNoEntities: false,
  },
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
  ],
  host: process.env.POSTGRES_HOST || 'localhost',
  user: process.env.POSTGRES_USER || 'lion',
  password: process.env.POSTGRES_PASSWORD || 'pipgandalf',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  dbName: process.env.POSTGRES_DB || 'lion',
  // enable debug mode to log SQL queries and discovery information
  debug: process.env.NODE_ENV !== 'production',
  migrations: {
    path: 'dist/migrations',
    pathTs: 'src/migrations',
  },
});
