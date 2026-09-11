import * as schema from './schema.js';
export declare const relations: import('drizzle-orm').ExtractTablesWithRelations<
  {
    account: {
      user: import('drizzle-orm').One<'user', true>;
    };
    user: {
      accounts: import('drizzle-orm').Many<'account'>;
      oauthAccessTokens: import('drizzle-orm').Many<'oauthAccessToken'>;
      oauthClientsUserId: import('drizzle-orm').Many<'oauthClient'>;
      oauthClientsViaOauthConsent: import('drizzle-orm').Many<'oauthClient'>;
      oauthRefreshTokens: import('drizzle-orm').Many<'oauthRefreshToken'>;
      passkeys: import('drizzle-orm').Many<'passkey'>;
      sessions: import('drizzle-orm').Many<'session'>;
      twoFactors: import('drizzle-orm').Many<'twoFactor'>;
      appliedRules: import('drizzle-orm').Many<'appliedRules'>;
      folders: import('drizzle-orm').Many<'folders'>;
      subscriptions: import('drizzle-orm').Many<'subscriptions'>;
      userFilters: import('drizzle-orm').Many<'userFilters'>;
    };
    oauthAccessToken: {
      oauthClient: import('drizzle-orm').One<'oauthClient', true>;
      oauthRefreshToken: import('drizzle-orm').One<'oauthRefreshToken', true>;
      session: import('drizzle-orm').One<'session', true>;
      user: import('drizzle-orm').One<'user', true>;
    };
    oauthClient: {
      oauthAccessTokens: import('drizzle-orm').Many<'oauthAccessToken'>;
      user: import('drizzle-orm').One<'user', true>;
      users: import('drizzle-orm').Many<'user'>;
      oauthRefreshTokens: import('drizzle-orm').Many<'oauthRefreshToken'>;
    };
    oauthRefreshToken: {
      oauthAccessTokens: import('drizzle-orm').Many<'oauthAccessToken'>;
      oauthClient: import('drizzle-orm').One<'oauthClient', true>;
      session: import('drizzle-orm').One<'session', true>;
      user: import('drizzle-orm').One<'user', true>;
    };
    session: {
      oauthAccessTokens: import('drizzle-orm').Many<'oauthAccessToken'>;
      oauthRefreshTokens: import('drizzle-orm').Many<'oauthRefreshToken'>;
      user: import('drizzle-orm').One<'user', true>;
    };
    passkey: {
      user: import('drizzle-orm').One<'user', true>;
    };
    twoFactor: {
      user: import('drizzle-orm').One<'user', true>;
    };
    appliedRules: {
      article: import('drizzle-orm').One<'articles', true>;
      userFilter: import('drizzle-orm').One<'userFilters', true>;
      user: import('drizzle-orm').One<'user', true>;
    };
    articles: {
      appliedRules: import('drizzle-orm').Many<'appliedRules'>;
      feed: import('drizzle-orm').One<'feeds', true>;
      enclosures: import('drizzle-orm').Many<'enclosures'>;
      userArticleStates: import('drizzle-orm').Many<'userArticleStates'>;
    };
    userFilters: {
      appliedRules: import('drizzle-orm').Many<'appliedRules'>;
      user: import('drizzle-orm').One<'user', true>;
    };
    feeds: {
      articles: import('drizzle-orm').Many<'articles'>;
      subscriptions: import('drizzle-orm').Many<'subscriptions'>;
    };
    enclosures: {
      article: import('drizzle-orm').One<'articles', true>;
    };
    folders: {
      user: import('drizzle-orm').One<'user', true>;
      subscriptions: import('drizzle-orm').Many<'subscriptions'>;
    };
    subscriptions: {
      feed: import('drizzle-orm').One<'feeds', true>;
      folder: import('drizzle-orm').One<'folders', true>;
      user: import('drizzle-orm').One<'user', true>;
    };
  },
  import('drizzle-orm').ExtractTablesFromSchema<typeof schema>
>;
