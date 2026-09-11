import type { ItunesNs, MediaNs, YtNs } from 'feedsmith';
export declare const account: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'account';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    accountId: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    providerId: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    accessToken: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    refreshToken: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    idToken: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    accessTokenExpiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'account';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    refreshTokenExpiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'account';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    scope: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    password: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'account';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'account';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'account',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'account';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const apikey: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'apikey';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    configId: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
        >
      >,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    start: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    referenceId: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    prefix: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    key: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    refillInterval: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgIntegerBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    refillAmount: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgIntegerBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    lastRefillAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    enabled: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    rateLimitEnabled: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    rateLimitTimeWindow: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    rateLimitMax: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    requestCount: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    remaining: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgIntegerBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    lastRequest: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    permissions: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    metadata: import('drizzle-orm/pg-core').PgBuildColumn<
      'apikey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'apikey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const jwks: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'jwks';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    publicKey: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    privateKey: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    alg: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    crv: import('drizzle-orm/pg-core').PgBuildColumn<
      'jwks',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'jwks';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const oauthAccessToken: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'oauth_access_token';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    token: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    clientId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    sessionId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    referenceId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    refreshId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    scopes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_access_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetDimensions<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
          1
        >
      >,
      {
        name: string;
        tableName: 'oauth_access_token';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const oauthClient: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'oauth_client';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    clientId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    clientSecret: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    disabled: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    skipConsent: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgBooleanBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    enableEndSession: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgBooleanBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    subjectType: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    scopes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    uri: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    icon: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    contacts: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    tos: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    policy: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    softwareId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    softwareVersion: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    softwareStatement: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    redirectUris: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetDimensions<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
          1
        >
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    postLogoutRedirectUris: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    tokenEndpointAuthMethod: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    grantTypes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    responseTypes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    public: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgBooleanBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    type: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    requirePkce: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgBooleanBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    referenceId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    metadata: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_client',
      import('drizzle-orm/pg-core').PgJsonbBuilder,
      {
        name: string;
        tableName: 'oauth_client';
        dataType: 'object json';
        data: unknown;
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const oauthConsent: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'oauth_consent';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    clientId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    referenceId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    scopes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetDimensions<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
          1
        >
      >,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_consent',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_consent';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const oauthRefreshToken: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'oauth_refresh_token';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    token: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    clientId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    sessionId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    referenceId: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    revoked: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    authTime: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    scopes: import('drizzle-orm/pg-core').PgBuildColumn<
      'oauth_refresh_token',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetDimensions<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
          1
        >
      >,
      {
        name: string;
        tableName: 'oauth_refresh_token';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const passkey: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'passkey';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    publicKey: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    credentialId: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    counter: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    deviceType: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    backedUp: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    transports: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    aaguid: import('drizzle-orm/pg-core').PgBuildColumn<
      'passkey',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'passkey';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const session: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'session';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'session';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'session';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    token: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'session';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'session';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'session';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    ipAddress: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'session';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userAgent: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'session';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'session',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'session';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const twoFactor: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'two_factor';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    secret: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    backupCodes: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    verified: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    failedVerificationCount: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    lockedUntil: import('drizzle-orm/pg-core').PgBuildColumn<
      'two_factor',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'two_factor';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const user: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'user';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    email: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    emailVerified: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    image: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'user';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'user';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    twoFactorEnabled: import('drizzle-orm/pg-core').PgBuildColumn<
      'user',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>,
      {
        name: string;
        tableName: 'user';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const verification: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'verification';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'verification';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    identifier: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'verification';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    value: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'verification';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    expiresAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'verification';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    createdAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'verification';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updatedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'verification',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'verification';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const filterActionEnum: import('drizzle-orm/pg-core').PgEnum<
  ['blur', 'hide', 'markRead']
>;
export declare const appliedRules: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'applied_rules';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetIsPrimaryKey<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    articleId: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    ruleId: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    appliedAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<
          import('drizzle-orm/pg-core').PgTimestampBuilder
        >
      >,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    action: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgEnumColumnBuilder<['blur', 'hide', 'markRead']>
      >,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string enum';
        data: 'blur' | 'hide' | 'markRead';
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: ['blur', 'hide', 'markRead'];
        identity: undefined;
        generated: undefined;
      }
    >;
    contentWarning: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    isUndone: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    undoneAt: import('drizzle-orm/pg-core').PgBuildColumn<
      'applied_rules',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'applied_rules';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const articles: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'articles';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    minifluxId: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgSerialBuilder>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'number int32';
        data: number;
        driverParam: number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    title: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
        >
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    url: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    hash: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    description: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    rawContent: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    readableHtml: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    readableText: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    fullArticleHtml: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    fullArticleText: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    keywords: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').SetDimensions<
            import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
            1
          >
        >
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    published: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updated: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'articles';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    categories: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').SetDimensions<
            import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
            1
          >
        >
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    authors: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').SetDimensions<
            import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
            1
          >
        >
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    image: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    imageAlt: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    media: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').Set$Type<
        import('drizzle-orm/pg-core').PgJsonbBuilder,
        MediaNs.Content<false>[]
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'object json';
        data: MediaNs.Content<false>[];
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    itunes: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').Set$Type<
        import('drizzle-orm/pg-core').PgJsonbBuilder,
        ItunesNs.Item
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'object json';
        data: ItunesNs.Item;
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    youtube: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').Set$Type<
        import('drizzle-orm/pg-core').PgJsonbBuilder,
        YtNs.Item
      >,
      {
        name: string;
        tableName: 'articles';
        dataType: 'object json';
        data: YtNs.Item;
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    feedId: import('drizzle-orm/pg-core').PgBuildColumn<
      'articles',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>,
      {
        name: string;
        tableName: 'articles';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const enclosures: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'enclosures';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').SetIsPrimaryKey<import('drizzle-orm/pg-core').PgSerialBuilder>,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'number int32';
        data: number;
        driverParam: number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    entryId: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    url: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    size: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').PgIntegerBuilder,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    mimeType: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    mediaProgression: import('drizzle-orm/pg-core').PgBuildColumn<
      'enclosures',
      import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgIntegerBuilder>,
      {
        name: string;
        tableName: 'enclosures';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: false;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const feeds: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'feeds';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    minifluxId: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgSerialBuilder>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'number int32';
        data: number;
        driverParam: number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    title: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    subtitle: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    url: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    site_url: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    etag_header: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>
        >
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    last_modified_header: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>
        >
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    parsingErrorMessage: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    parsingErrorCount: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgIntegerBuilder>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'number int32';
        data: number;
        driverParam: string | number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userAgent: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    crawler: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    lastChecked: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgTimestampBuilder>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    updated: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').PgTimestampBuilder,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'object date';
        data: Date;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    categories: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<
          import('drizzle-orm/pg-core').SetDimensions<
            import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
            1
          >
        >
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    itunes: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').Set$Type<
        import('drizzle-orm/pg-core').PgJsonbBuilder,
        ItunesNs.Feed<false>
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'object json';
        data: ItunesNs.Feed<false>;
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    youtube: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').Set$Type<
        import('drizzle-orm/pg-core').PgJsonbBuilder,
        YtNs.Feed
      >,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'object json';
        data: YtNs.Feed;
        driverParam: unknown;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    favicon: import('drizzle-orm/pg-core').PgBuildColumn<
      'feeds',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'feeds';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const folders: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'folders';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'folders',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'folders';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    minifluxId: import('drizzle-orm/pg-core').PgBuildColumn<
      'folders',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgSerialBuilder>,
      {
        name: string;
        tableName: 'folders';
        dataType: 'number int32';
        data: number;
        driverParam: number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'folders',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'folders';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'folders',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'folders';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const subscriptions: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'subscriptions';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetIsPrimaryKey<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userMinifluxId: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgSerialBuilder>,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'number int32';
        data: number;
        driverParam: number;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    feedId: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    description: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    folderId: import('drizzle-orm/pg-core').PgBuildColumn<
      'subscriptions',
      import('drizzle-orm/pg-core').PgUUIDBuilder,
      {
        name: string;
        tableName: 'subscriptions';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const userArticleStates: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'user_article_states';
  schema: undefined;
  columns: {
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    articleId: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<import('drizzle-orm/pg-core').PgUUIDBuilder>,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    isRead: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    isStarred: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    isBlurred: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    isHidden: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    contentWarning: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_article_states',
      import('drizzle-orm/pg-core').SetDimensions<
        import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
        1
      >,
      {
        name: string;
        tableName: 'user_article_states';
        dataType: 'string';
        data: string[];
        driverParam: string | string[];
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
export declare const userFilters: import('drizzle-orm/pg-core').PgTableWithColumns<{
  name: 'user_filters';
  schema: undefined;
  columns: {
    id: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').SetHasDefault<
        import('drizzle-orm/pg-core').SetIsPrimaryKey<import('drizzle-orm/pg-core').PgUUIDBuilder>
      >,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'string uuid';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    name: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').PgVarcharBuilder<[string, ...string[]]>,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: false;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    userId: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').PgTextBuilder<[string, ...string[]]>
      >,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'string';
        data: string;
        driverParam: string;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    conditions: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').Set$Type<
          import('drizzle-orm/pg-core').PgJsonbBuilder,
          Conditions
        >
      >,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'object json';
        data: Conditions;
        driverParam: unknown;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    action: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').Set$Type<
          import('drizzle-orm/pg-core').PgJsonbBuilder,
          {
            type: 'blur' | 'hide' | 'markRead';
            contentWarning: string | null;
          }
        >
      >,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'object json';
        data: {
          type: 'blur' | 'hide' | 'markRead';
          contentWarning: string | null;
        };
        driverParam: unknown;
        notNull: true;
        hasDefault: false;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
    enabled: import('drizzle-orm/pg-core').PgBuildColumn<
      'user_filters',
      import('drizzle-orm/pg-core').SetNotNull<
        import('drizzle-orm/pg-core').SetHasDefault<import('drizzle-orm/pg-core').PgBooleanBuilder>
      >,
      {
        name: string;
        tableName: 'user_filters';
        dataType: 'boolean';
        data: boolean;
        driverParam: boolean;
        notNull: true;
        hasDefault: true;
        isPrimaryKey: false;
        isAutoincrement: false;
        hasRuntimeDefault: false;
        enumValues: undefined;
        identity: undefined;
        generated: undefined;
      }
    >;
  };
  dialect: 'pg';
}>;
