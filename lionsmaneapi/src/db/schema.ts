import { sql } from 'drizzle-orm';
import {
  pgTable,
  pgEnum,
  serial,
  varchar,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
  foreignKey,
  primaryKey,
  unique,
  pgView,
} from 'drizzle-orm/pg-core';
import { ItunesNs, MediaNs, YtNs } from 'feedsmith';

export const filterAction = pgEnum('filterAction', ['blur', 'hide', 'mark_read']);

export const account = pgTable(
  'account',
  {
    id: varchar({ length: 255 }).primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'account_user_id_id_foreign',
    }).onDelete('cascade'),
    index('account_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const apikey = pgTable(
  'apikey',
  {
    id: varchar({ length: 255 }).primaryKey(),
    configId: varchar('config_id', { length: 255 }).default('default').notNull(),
    name: text(),
    start: text(),
    referenceId: varchar('reference_id', { length: 255 }).notNull(),
    prefix: text(),
    key: varchar({ length: 255 }).notNull(),
    refillInterval: integer('refill_interval'),
    refillAmount: integer('refill_amount'),
    lastRefillAt: timestamp('last_refill_at', { withTimezone: true }),
    enabled: boolean().default(true),
    rateLimitEnabled: boolean('rate_limit_enabled').default(true),
    rateLimitTimeWindow: integer('rate_limit_time_window').default(86400000),
    rateLimitMax: integer('rate_limit_max').default(10),
    requestCount: integer('request_count').default(0),
    remaining: integer(),
    lastRequest: timestamp('last_request', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
    permissions: text(),
    metadata: text(),
  },
  (table) => [
    index('apikey_config_id_index').using('btree', table.configId.asc().nullsLast()),
    index('apikey_key_index').using('btree', table.key.asc().nullsLast()),
    index('apikey_reference_id_index').using('btree', table.referenceId.asc().nullsLast()),
  ],
);

export const appliedRules = pgTable(
  'applied_rules',
  {
    id: uuid()
      .default(sql`uuidv7()`)
      .primaryKey(),
    userId: varchar({ length: 255 }).notNull(),
    articleId: uuid().notNull(),
    ruleId: uuid('rule_id').notNull(),
    appliedAt: timestamp('applied_at', { precision: 6 })
      .default(sql`now()`)
      .notNull(),
    action: filterAction().notNull(),
    contentWarning: varchar('content_warning', { length: 256 }),
    isUndone: boolean('is_undone').notNull(),
    undoneAt: timestamp('undone_at', { precision: 6 }),
  },
  (table) => [
    foreignKey({
      columns: [table.articleId],
      foreignColumns: [articles.id],
      name: 'applied_rules_articleId_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.ruleId],
      foreignColumns: [userFilters.id],
      name: 'applied_rules_rule_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'applied_rules_userId_foreign',
    }).onDelete('cascade'),
    index('applied_rules_articleId_index').using('btree', table.articleId.asc().nullsLast()),
  ],
);

export const articles = pgTable(
  'articles',
  {
    id: uuid()
      .default(sql`uuidv7()`)
      .primaryKey(),
    title: text(),
    url: text(),
    hash: varchar({ length: 64 }).notNull(),
    description: text(),
    rawContent: text('raw_content'),
    readableHtml: text('readable_html'),
    readableText: text('readable_text'),
    fullArticleHtml: text('full_article_html'),
    fullArticleText: text('full_article_text'),
    keywords: varchar().array(),
    published: timestamp({ withTimezone: true }),
    updated: timestamp({ withTimezone: true }),
    categories: text().array(),
    authors: text().array(),
    image: text(),
    imageAlt: text('image_alt'),
    media: jsonb().$type<MediaNs.ItemOrFeed>(),
    itunes: jsonb().$type<ItunesNs.Item>(),
    youtube: jsonb().$type<YtNs.Item>(),
    feedId: uuid('feed_id').notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.feedId],
      foreignColumns: [feeds.id],
      name: 'articles_feed_id_foreign',
    }).onDelete('cascade'),
    index('articles_feed_id_published_id_index').using(
      'btree',
      table.feedId.asc().nullsLast(),
      table.published.asc().nullsLast(),
      table.id.asc().nullsLast(),
    ),
    index('articles_feed_id_url_index').using(
      'btree',
      table.feedId.asc().nullsLast(),
      table.url.asc().nullsLast(),
    ),
    index('articles_published_id_index').using(
      'btree',
      table.published.asc().nullsLast(),
      table.id.asc().nullsLast(),
    ),
    index('articles_readable_text_index').using(
      'gin',
      sql`to_tsvector('simple'::regconfig, readable_text)`,
    ),
    unique('articles_hash_feed_id_unique').on(table.hash, table.feedId),
  ],
);

export const enclosures = pgTable(
  'enclosures',
  {
    id: serial().primaryKey(),
    articleId: uuid('article_id').notNull(),
    url: text().notNull(),
    size: integer(),
    mimeType: varchar('mime_type', { length: 256 }),
    mediaProgression: integer('media_progression'),
  },
  (table) => [
    foreignKey({
      columns: [table.articleId],
      foreignColumns: [articles.id],
      name: 'enclosures_article_id_foreign',
    }).onDelete('cascade'),
    index('enclosures_article_id_index').using('btree', table.articleId.asc().nullsLast()),
  ],
);

export const feeds = pgTable(
  'feeds',
  {
    id: uuid()
      .default(sql`uuidv7()`)
      .primaryKey(),
    title: text().notNull(),
    subtitle: text(),
    url: text().notNull(),
    siteUrl: text('site_url').notNull(),
    etagHeader: varchar('etag_header', { length: 256 }),
    lastModifiedHeader: varchar('last_modified_header', { length: 256 }),
    parsingErrorMessage: varchar('parsing_error_message', { length: 256 }),
    parsingErrorCount: integer('parsing_error_count').default(0).notNull(),
    userAgent: varchar('user_agent', { length: 256 }),
    crawler: boolean().default(false).notNull(),
    lastChecked: timestamp('last_checked', { precision: 6 }).notNull(),
    updated: timestamp({ withTimezone: true }),
    categories: varchar().array().notNull(),
    itunes: jsonb().$type<ItunesNs.Feed>(),
    youtube: jsonb().$type<YtNs.Feed>(),
    icon: varchar({ length: 255 }),
    fetchIntervalMinutes: integer('fetch_interval_minutes').default(45).notNull(),
    nextFetchAt: timestamp('next_fetch_at', { precision: 6 })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [
    index('feeds_last_checked_index').using('btree', table.lastChecked.asc().nullsLast()),
    index('feeds_next_fetch_at_index').using('btree', table.nextFetchAt.asc().nullsLast()),
    index('feeds_url_index').using('btree', table.url.asc().nullsLast()),
    unique('feeds_url_unique').on(table.url),
  ],
);

export const folders = pgTable(
  'folders',
  {
    id: uuid()
      .default(sql`uuidv7()`)
      .primaryKey(),
    name: varchar({ length: 100 }).notNull(),
    userId: varchar('user_id', { length: 255 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'folders_user_id_foreign',
    }),
    unique('folders_name_user_id_unique').on(table.name, table.userId),
  ],
);

export const jwks = pgTable('jwks', {
  id: varchar({ length: 255 }).primaryKey(),
  publicKey: text('public_key').notNull(),
  privateKey: text('private_key').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  alg: text(),
  crv: text(),
});

export const oauthAccessToken = pgTable(
  'oauthAccessToken',
  {
    id: varchar({ length: 255 }).primaryKey(),
    token: varchar({ length: 255 }).notNull(),
    clientId: varchar('client_id', { length: 255 }).notNull(),
    sessionId: varchar('session_id', { length: 255 }),
    userId: varchar('user_id', { length: 255 }),
    referenceId: text('reference_id'),
    authorizationCodeId: varchar('authorization_code_id', { length: 255 }),
    resources: text().array(),
    requestedUserInfoClaims: text('requested_user_info_claims').array(),
    refreshId: varchar('refresh_id', { length: 255 }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    revoked: timestamp({ withTimezone: true }),
    confirmation: jsonb(),
    scopes: text().array().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.clientId],
      foreignColumns: [oauthClient.clientId],
      name: 'oauthAccessToken_client_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.refreshId],
      foreignColumns: [oauthRefreshToken.id],
      name: 'oauthAccessToken_refresh_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.sessionId],
      foreignColumns: [session.id],
      name: 'oauthAccessToken_session_id_id_foreign',
    }).onDelete('set null'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'oauthAccessToken_user_id_id_foreign',
    }).onDelete('cascade'),
    index('oauthAccessToken_authorization_code_id_index').using(
      'btree',
      table.authorizationCodeId.asc().nullsLast(),
    ),
    index('oauthAccessToken_client_id_id_index').using('btree', table.clientId.asc().nullsLast()),
    index('oauthAccessToken_refresh_id_id_index').using('btree', table.refreshId.asc().nullsLast()),
    index('oauthAccessToken_session_id_id_index').using('btree', table.sessionId.asc().nullsLast()),
    index('oauthAccessToken_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
    unique('oauthAccessToken_token_unique').on(table.token),
  ],
);

export const oauthClient = pgTable(
  'oauthClient',
  {
    id: varchar({ length: 255 }).primaryKey(),
    clientId: varchar('client_id', { length: 255 }).notNull(),
    clientSecret: text('client_secret'),
    clientDiscoveryId: text('client_discovery_id'),
    disabled: boolean().default(false),
    skipConsent: boolean('skip_consent'),
    enableEndSession: boolean('enable_end_session'),
    subjectType: text('subject_type'),
    scopes: text().array(),
    clientCredentialsScopes: text('client_credentials_scopes').array().default([]),
    userId: varchar('user_id', { length: 255 }),
    createdAt: timestamp('created_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }),
    name: text(),
    uri: text(),
    icon: text(),
    contacts: text().array(),
    tos: text(),
    policy: text(),
    softwareId: text('software_id'),
    softwareVersion: text('software_version'),
    softwareStatement: text('software_statement'),
    redirectUris: text('redirect_uris').array().notNull(),
    postLogoutRedirectUris: text('post_logout_redirect_uris').array(),
    backchannelLogoutUri: text('backchannel_logout_uri'),
    backchannelLogoutSessionRequired: boolean('backchannel_logout_session_required'),
    tokenEndpointAuthMethod: text('token_endpoint_auth_method'),
    applicationType: text('application_type'),
    jwks: text(),
    jwksUri: text('jwks_uri'),
    grantTypes: text('grant_types').array(),
    responseTypes: text('response_types').array(),
    requirePKCE: boolean('require_pkce'),
    dpopBoundAccessTokens: boolean('dpop_bound_access_tokens').default(false),
    referenceId: text('reference_id'),
    metadata: jsonb(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'oauthClient_user_id_id_foreign',
    }).onDelete('cascade'),
    index('oauthClient_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
    unique('oauthClient_client_id_unique').on(table.clientId),
  ],
);

export const oauthClientAssertion = pgTable('oauthClientAssertion', {
  id: varchar({ length: 255 }).primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const oauthClientResource = pgTable(
  'oauthClientResource',
  {
    id: varchar({ length: 255 }).primaryKey(),
    clientId: varchar('client_id', { length: 255 }).notNull(),
    resourceId: varchar('resource_id', { length: 255 }).notNull(),
    metadata: jsonb(),
    createdAt: timestamp('created_at', { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      columns: [table.clientId],
      foreignColumns: [oauthClient.clientId],
      name: 'oauthClientResource_client_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.resourceId],
      foreignColumns: [oauthResource.identifier],
      name: 'oauthClientResource_resource_id_id_foreign',
    }).onDelete('cascade'),
    index('oauthClientResource_client_id_id_index').using(
      'btree',
      table.clientId.asc().nullsLast(),
    ),
    index('oauthClientResource_resource_id_id_index').using(
      'btree',
      table.resourceId.asc().nullsLast(),
    ),
    unique('oauthClientResource_client_id_id_resource_id_id_unique').on(
      table.clientId,
      table.resourceId,
    ),
  ],
);

export const oauthConsent = pgTable(
  'oauthConsent',
  {
    id: varchar({ length: 255 }).primaryKey(),
    clientId: varchar('client_id', { length: 255 }).notNull(),
    userId: varchar('user_id', { length: 255 }),
    referenceId: text('reference_id'),
    resources: text().array(),
    requestedUserInfoClaims: text('requested_user_info_claims').array(),
    scopes: text().array().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.clientId],
      foreignColumns: [oauthClient.clientId],
      name: 'oauthConsent_client_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'oauthConsent_user_id_id_foreign',
    }).onDelete('cascade'),
    index('oauthConsent_client_id_id_index').using('btree', table.clientId.asc().nullsLast()),
    index('oauthConsent_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const oauthRefreshToken = pgTable(
  'oauthRefreshToken',
  {
    id: varchar({ length: 255 }).primaryKey(),
    token: varchar({ length: 255 }).notNull(),
    clientId: varchar('client_id', { length: 255 }).notNull(),
    sessionId: varchar('session_id', { length: 255 }),
    userId: varchar('user_id', { length: 255 }).notNull(),
    referenceId: text('reference_id'),
    authorizationCodeId: varchar('authorization_code_id', { length: 255 }),
    resources: text().array(),
    requestedUserInfoClaims: text('requested_user_info_claims').array(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    revoked: timestamp({ withTimezone: true }),
    rotatedAt: timestamp('rotated_at', { withTimezone: true }),
    rotationReplayResponse: text('rotation_replay_response'),
    rotationReplayExpiresAt: timestamp('rotation_replay_expires_at', { withTimezone: true }),
    authTime: timestamp('auth_time', { withTimezone: true }),
    confirmation: jsonb(),
    scopes: text().array().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.clientId],
      foreignColumns: [oauthClient.clientId],
      name: 'oauthRefreshToken_client_id_id_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.sessionId],
      foreignColumns: [session.id],
      name: 'oauthRefreshToken_session_id_id_foreign',
    }).onDelete('set null'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'oauthRefreshToken_user_id_id_foreign',
    }).onDelete('cascade'),
    index('oauthRefreshToken_authorization_code_id_index').using(
      'btree',
      table.authorizationCodeId.asc().nullsLast(),
    ),
    index('oauthRefreshToken_client_id_id_index').using('btree', table.clientId.asc().nullsLast()),
    index('oauthRefreshToken_session_id_id_index').using(
      'btree',
      table.sessionId.asc().nullsLast(),
    ),
    index('oauthRefreshToken_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
    unique('oauthRefreshToken_token_unique').on(table.token),
  ],
);

export const oauthResource = pgTable(
  'oauthResource',
  {
    id: varchar({ length: 255 }).primaryKey(),
    identifier: varchar({ length: 255 }).notNull(),
    name: text().notNull(),
    accessTokenTtl: integer('access_token_ttl'),
    refreshTokenTtl: integer('refresh_token_ttl'),
    signingAlgorithm: text('signing_algorithm'),
    signingKeyId: text('signing_key_id'),
    allowedScopes: text('allowed_scopes').array(),
    customClaims: jsonb('custom_claims'),
    dpopBoundAccessTokensRequired: boolean('dpop_bound_access_tokens_required').default(false),
    disabled: boolean().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }),
    policyVersion: integer('policy_version').default(1),
    metadata: jsonb(),
  },
  (table) => [unique('oauthResource_identifier_unique').on(table.identifier)],
);

export const passkey = pgTable(
  'passkey',
  {
    id: varchar({ length: 255 }).primaryKey(),
    name: text(),
    publicKey: text('public_key').notNull(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    credentialID: varchar('credential_id', { length: 255 }).notNull(),
    counter: integer().notNull(),
    deviceType: text('device_type').notNull(),
    backedUp: boolean('backed_up').notNull(),
    transports: text(),
    createdAt: timestamp('created_at', { withTimezone: true }),
    aaguid: text(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'passkey_user_id_id_foreign',
    }).onDelete('cascade'),
    index('passkey_credential_id_index').using('btree', table.credentialID.asc().nullsLast()),
    index('passkey_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const session = pgTable(
  'session',
  {
    id: varchar({ length: 255 }).primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: varchar({ length: 255 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: varchar('user_id', { length: 255 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'session_user_id_id_foreign',
    }).onDelete('cascade'),
    index('session_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
    unique('session_token_unique').on(table.token),
  ],
);

export const subscriptions = pgTable(
  'subscriptions',
  {
    userId: varchar('user_id', { length: 255 }).notNull(),
    feedId: uuid('feed_id').notNull(),
    description: text(),
    folderId: uuid('folder_id'),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.feedId], name: 'subscriptions_pkey' }),
    foreignKey({
      columns: [table.feedId],
      foreignColumns: [feeds.id],
      name: 'subscriptions_feed_id_foreign',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    foreignKey({
      columns: [table.folderId],
      foreignColumns: [folders.id],
      name: 'subscriptions_folder_id_foreign',
    }).onDelete('set null'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'subscriptions_user_id_foreign',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    index('subscriptions_feed_id_index').using('btree', table.feedId.asc().nullsLast()),
    index('subscriptions_user_id_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const twoFactor = pgTable(
  'twoFactor',
  {
    id: varchar({ length: 255 }).primaryKey(),
    secret: varchar({ length: 255 }).notNull(),
    backupCodes: text('backup_codes').notNull(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    verified: boolean().default(true),
    failedVerificationCount: integer('failed_verification_count').default(0),
    lockedUntil: timestamp('locked_until', { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'twoFactor_user_id_id_foreign',
    }).onDelete('cascade'),
    index('twoFactor_secret_index').using('btree', table.secret.asc().nullsLast()),
    index('twoFactor_user_id_id_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const user = pgTable(
  'user',
  {
    id: varchar({ length: 255 }).primaryKey(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    image: text(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
    twoFactorEnabled: boolean('two_factor_enabled').default(false),
  },
  (table) => [unique('user_email_unique').on(table.email)],
);

export const userArticleStates = pgTable(
  'user_article_states',
  {
    userId: varchar({ length: 255 }).notNull(),
    articleId: uuid().notNull(),
    isRead: boolean('is_read').default(false).notNull(),
    isStarred: boolean('is_starred').default(false).notNull(),
    isBlurred: boolean('is_blurred').default(false).notNull(),
    isHidden: boolean('is_hidden').default(false).notNull(),
    contentWarning: varchar('content_warning').array(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.articleId], name: 'user_article_states_pkey' }),
    foreignKey({
      columns: [table.articleId],
      foreignColumns: [articles.id],
      name: 'user_article_states_articleId_foreign',
    }).onDelete('cascade'),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'user_article_states_userId_foreign',
    }).onDelete('cascade'),
    index('user_article_states_articleId_userId_index').using(
      'btree',
      table.articleId.asc().nullsLast(),
      table.userId.asc().nullsLast(),
    ),
    index('user_article_states_userId_articleId_index')
      .using('btree', table.userId.asc().nullsLast(), table.articleId.asc().nullsLast())
      .where(sql`(is_starred = true)`),
  ],
);

export const userFilters = pgTable(
  'user_filters',
  {
    id: uuid()
      .default(sql`uuidv7()`)
      .primaryKey(),
    name: varchar({ length: 256 }),
    userId: varchar({ length: 255 }).notNull(),
    conditions: jsonb().notNull(),
    action: jsonb().notNull(),
    enabled: boolean().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'user_filters_userId_foreign',
    }).onDelete('cascade'),
    index('user_filters_userId_index').using('btree', table.userId.asc().nullsLast()),
  ],
);

export const verification = pgTable(
  'verification',
  {
    id: varchar({ length: 255 }).primaryKey(),
    identifier: varchar({ length: 255 }).notNull(),
    value: text().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    index('verification_identifier_index').using('btree', table.identifier.asc().nullsLast()),
  ],
);
export const feedUnreadCounts = pgView('feed_unread_counts', {
  userId: varchar('user_id', { length: 255 }),
  feedId: uuid('feed_id'),
  unreadCount: integer('unread_count'),
}).as(
  sql`SELECT s.user_id, a.feed_id, count(*)::integer AS unread_count FROM subscriptions s JOIN articles a ON a.feed_id = s.feed_id LEFT JOIN user_article_states uas ON uas."articleId" = a.id AND uas."userId"::text = s.user_id::text AND uas.is_read = true WHERE uas."articleId" IS NULL GROUP BY s.user_id, a.feed_id`,
);

export const userArticles = pgView('user_articles', {
  id: uuid().notNull(),
  title: text(),
  url: text(),
  hash: varchar({ length: 64 }).notNull(),
  description: text(),
  rawContent: text('raw_content'),
  readableHtml: text('readable_html'),
  readableText: text('readable_text'),
  fullArticleHtml: text('full_article_html'),
  fullArticleText: text('full_article_text'),
  keywords: varchar().array(),
  published: timestamp({ withTimezone: true }),
  updated: timestamp({ withTimezone: true }),
  categories: text().array(),
  authors: text().array(),
  image: text(),
  imageAlt: text('image_alt'),
  media: jsonb(),
  itunes: jsonb(),
  youtube: jsonb(),
  feedId: uuid('feed_id').notNull(),
  feedTitle: text('feed_title').notNull(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  folderId: uuid('folder_id'),
  isRead: boolean('is_read').notNull(),
  isStarred: boolean('is_starred').notNull(),
  isHidden: boolean('is_hidden').notNull(),
  isBlurred: boolean('is_blurred').notNull(),
  contentWarning: varchar('content_warning').array(),
  enclosures: jsonb()
    .$type<{ url: string; mimeType: string | null; size: number | null }[]>()
    .notNull(),
}).as(
  sql`SELECT a.id, a.title, a.url, a.hash, a.description, a.raw_content, a.readable_html, a.readable_text, a.full_article_html, a.full_article_text, a.keywords, a.published, a.updated, a.categories, a.authors, a.image, a.image_alt, a.media, a.itunes, a.youtube, a.feed_id, f.title AS feed_title, s.user_id, s.folder_id, COALESCE(uas.is_read, false) AS is_read, COALESCE(uas.is_starred, false) AS is_starred, COALESCE(uas.is_hidden, false) AS is_hidden, COALESCE(uas.is_blurred, false) AS is_blurred, uas.content_warning, COALESCE(( SELECT jsonb_agg(jsonb_build_object('url', e.url, 'mimeType', e.mime_type, 'size', e.size) ORDER BY e.id) AS jsonb_agg FROM enclosures e WHERE e.article_id = a.id), '[]'::jsonb) AS enclosures FROM articles a JOIN subscriptions s ON s.feed_id = a.feed_id JOIN feeds f ON f.id = a.feed_id LEFT JOIN user_article_states uas ON uas."articleId" = a.id AND uas."userId"::text = s.user_id::text`,
);
