import { defineRelations } from 'drizzle-orm';

import * as schema from './schema.js';

export const relations = defineRelations(schema, (r) => ({
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  user: {
    accounts: r.many.account(),
    appliedRules: r.many.appliedRules(),
    folders: r.many.folders(),
    oauthAccessTokens: r.many.oauthAccessToken(),
    oauthClients: r.many.oauthClient({
      alias: 'oauthClientOwner',
    }),
    consentedClients: r.many.oauthClient({
      alias: 'oauthClientConsent',
    }),
    oauthConsents: r.many.oauthConsent(),
    oauthRefreshTokens: r.many.oauthRefreshToken(),
    passkeys: r.many.passkey(),
    sessions: r.many.session(),
    subscriptions: r.many.subscriptions(),
    twoFactors: r.many.twoFactor(),
    articles: r.many.articles(),
    userArticleStates: r.many.userArticleStates(),
    userFilters: r.many.userFilters(),
  },
  appliedRules: {
    article: r.one.articles({
      from: r.appliedRules.articleId,
      to: r.articles.id,
    }),
    userFilter: r.one.userFilters({
      from: r.appliedRules.ruleId,
      to: r.userFilters.id,
    }),
    user: r.one.user({
      from: r.appliedRules.userId,
      to: r.user.id,
    }),
  },
  articles: {
    appliedRules: r.many.appliedRules(),
    feed: r.one.feeds({
      from: r.articles.feedId,
      to: r.feeds.id,
    }),
    enclosures: r.many.enclosures(),
    users: r.many.user({
      from: r.articles.id.through(r.userArticleStates.articleId),
      to: r.user.id.through(r.userArticleStates.userId),
    }),
    userArticleStates: r.many.userArticleStates(),
  },
  userFilters: {
    appliedRules: r.many.appliedRules(),
    user: r.one.user({
      from: r.userFilters.userId,
      to: r.user.id,
    }),
  },
  feeds: {
    articles: r.many.articles(),
    subscriptions: r.many.subscriptions(),
  },
  enclosures: {
    article: r.one.articles({
      from: r.enclosures.articleId,
      to: r.articles.id,
    }),
  },
  folders: {
    user: r.one.user({
      from: r.folders.userId,
      to: r.user.id,
    }),
    subscriptions: r.many.subscriptions(),
  },
  oauthAccessToken: {
    oauthClient: r.one.oauthClient({
      from: r.oauthAccessToken.clientId,
      to: r.oauthClient.clientId,
    }),
    oauthRefreshToken: r.one.oauthRefreshToken({
      from: r.oauthAccessToken.refreshId,
      to: r.oauthRefreshToken.id,
    }),
    session: r.one.session({
      from: r.oauthAccessToken.sessionId,
      to: r.session.id,
    }),
    user: r.one.user({
      from: r.oauthAccessToken.userId,
      to: r.user.id,
    }),
  },
  oauthClient: {
    oauthAccessTokens: r.many.oauthAccessToken(),
    user: r.one.user({
      from: r.oauthClient.userId,
      to: r.user.id,
      alias: 'oauthClientOwner',
    }),
    oauthResources: r.many.oauthResource({
      from: r.oauthClient.clientId.through(r.oauthClientResource.clientId),
      to: r.oauthResource.identifier.through(r.oauthClientResource.resourceId),
    }),
    oauthClientResources: r.many.oauthClientResource(),
    consentingUsers: r.many.user({
      from: r.oauthClient.clientId.through(r.oauthConsent.clientId),
      to: r.user.id.through(r.oauthConsent.userId),
      alias: 'oauthClientConsent',
    }),
    oauthConsents: r.many.oauthConsent(),
    oauthRefreshTokens: r.many.oauthRefreshToken(),
  },
  oauthRefreshToken: {
    oauthAccessTokens: r.many.oauthAccessToken(),
    oauthClient: r.one.oauthClient({
      from: r.oauthRefreshToken.clientId,
      to: r.oauthClient.clientId,
    }),
    session: r.one.session({
      from: r.oauthRefreshToken.sessionId,
      to: r.session.id,
    }),
    user: r.one.user({
      from: r.oauthRefreshToken.userId,
      to: r.user.id,
    }),
  },
  session: {
    oauthAccessTokens: r.many.oauthAccessToken(),
    oauthRefreshTokens: r.many.oauthRefreshToken(),
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  oauthResource: {
    oauthClients: r.many.oauthClient(),
    oauthClientResources: r.many.oauthClientResource(),
  },
  oauthClientResource: {
    oauthClient: r.one.oauthClient({
      from: r.oauthClientResource.clientId,
      to: r.oauthClient.clientId,
    }),
    oauthResource: r.one.oauthResource({
      from: r.oauthClientResource.resourceId,
      to: r.oauthResource.identifier,
    }),
  },
  oauthConsent: {
    oauthClient: r.one.oauthClient({
      from: r.oauthConsent.clientId,
      to: r.oauthClient.clientId,
    }),
    user: r.one.user({
      from: r.oauthConsent.userId,
      to: r.user.id,
    }),
  },
  passkey: {
    user: r.one.user({
      from: r.passkey.userId,
      to: r.user.id,
    }),
  },
  subscriptions: {
    feed: r.one.feeds({
      from: r.subscriptions.feedId,
      to: r.feeds.id,
    }),
    folder: r.one.folders({
      from: r.subscriptions.folderId,
      to: r.folders.id,
    }),
    user: r.one.user({
      from: r.subscriptions.userId,
      to: r.user.id,
    }),
  },
  twoFactor: {
    user: r.one.user({
      from: r.twoFactor.userId,
      to: r.user.id,
    }),
  },
  userArticleStates: {
    article: r.one.articles({
      from: r.userArticleStates.articleId,
      to: r.articles.id,
    }),
    user: r.one.user({
      from: r.userArticleStates.userId,
      to: r.user.id,
    }),
  },
}));
