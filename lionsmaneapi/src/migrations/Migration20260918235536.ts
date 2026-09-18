import { Migration } from '@mikro-orm/migrations';

export class Migration20260918235536 extends Migration {

  override name = 'Migration20260918235536';

  override up(): void | Promise<void> {
    this.addSql(`create table "apikey" ("id" varchar(255) not null, "config_id" varchar(255) not null default 'default', "name" text null, "start" text null, "reference_id" varchar(255) not null, "prefix" text null, "key" varchar(255) not null, "refill_interval" int null, "refill_amount" int null, "last_refill_at" timestamptz null, "enabled" boolean null default true, "rate_limit_enabled" boolean null default true, "rate_limit_time_window" int null default 86400000, "rate_limit_max" int null default 10, "request_count" int null default 0, "remaining" int null, "last_request" timestamptz null, "expires_at" timestamptz null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "permissions" text null, "metadata" text null, primary key ("id"));`);
    this.addSql(`create index "apikey_config_id_index" on "apikey" ("config_id");`);
    this.addSql(`create index "apikey_reference_id_index" on "apikey" ("reference_id");`);
    this.addSql(`create index "apikey_key_index" on "apikey" ("key");`);

    this.addSql(`create table "jwks" ("id" varchar(255) not null, "public_key" text not null, "private_key" text not null, "created_at" timestamptz not null, "expires_at" timestamptz null, "alg" text null, "crv" text null, primary key ("id"));`);

    this.addSql(`create table "oauthClientAssertion" ("id" varchar(255) not null, "expires_at" timestamptz not null, primary key ("id"));`);

    this.addSql(`create table "oauthResource" ("id" varchar(255) not null, "identifier" varchar(255) not null, "name" text not null, "access_token_ttl" int null, "refresh_token_ttl" int null, "signing_algorithm" text null, "signing_key_id" text null, "allowed_scopes" text null, "custom_claims" jsonb null, "dpop_bound_access_tokens_required" boolean null default false, "disabled" boolean null default false, "created_at" timestamptz null, "updated_at" timestamptz null, "policy_version" int null default 1, "metadata" jsonb null, primary key ("id"));`);
    this.addSql(`alter table "oauthResource" add constraint "oauthResource_identifier_unique" unique ("identifier");`);

    this.addSql(`create table "user" ("id" varchar(255) not null, "name" varchar(255) not null, "email" varchar(255) not null, "email_verified" boolean not null default false, "image" text null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "two_factor_enabled" boolean null default false, primary key ("id"));`);
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);

    this.addSql(`create table "twoFactor" ("id" varchar(255) not null, "secret" varchar(255) not null, "backup_codes" text not null, "user_id_id" varchar(255) not null, "verified" boolean null default true, "failed_verification_count" int null default 0, "locked_until" timestamptz null, primary key ("id"));`);
    this.addSql(`create index "twoFactor_secret_index" on "twoFactor" ("secret");`);
    this.addSql(`create index "twoFactor_user_id_id_index" on "twoFactor" ("user_id_id");`);

    this.addSql(`create table "session" ("id" varchar(255) not null, "expires_at" timestamptz not null, "token" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "ip_address" text null, "user_agent" text null, "user_id_id" varchar(255) not null, primary key ("id"));`);
    this.addSql(`alter table "session" add constraint "session_token_unique" unique ("token");`);
    this.addSql(`create index "session_user_id_id_index" on "session" ("user_id_id");`);

    this.addSql(`create table "passkey" ("id" varchar(255) not null, "name" text null, "public_key" text not null, "user_id_id" varchar(255) not null, "credential_id" varchar(255) not null, "counter" int not null, "device_type" text not null, "backed_up" boolean not null, "transports" text null, "created_at" timestamptz null, "aaguid" text null, primary key ("id"));`);
    this.addSql(`create index "passkey_user_id_id_index" on "passkey" ("user_id_id");`);
    this.addSql(`create index "passkey_credential_id_index" on "passkey" ("credential_id");`);

    this.addSql(`create table "oauthClient" ("id" varchar(255) not null, "client_id" varchar(255) not null, "client_secret" text null, "client_discovery_id" text null, "disabled" boolean null default false, "skip_consent" boolean null, "enable_end_session" boolean null, "subject_type" text null, "scopes" text null, "client_credentials_scopes" text null, "user_id_id" varchar(255) null, "created_at" timestamptz null, "updated_at" timestamptz null, "name" text null, "uri" text null, "icon" text null, "contacts" text null, "tos" text null, "policy" text null, "software_id" text null, "software_version" text null, "software_statement" text null, "redirect_uris" text not null, "post_logout_redirect_uris" text null, "backchannel_logout_uri" text null, "backchannel_logout_session_required" boolean null, "token_endpoint_auth_method" text null, "application_type" text null, "jwks" text null, "jwks_uri" text null, "grant_types" text null, "response_types" text null, "require_pkce" boolean null, "dpop_bound_access_tokens" boolean null default false, "reference_id" text null, "metadata" jsonb null, primary key ("id"));`);
    this.addSql(`alter table "oauthClient" add constraint "oauthClient_client_id_unique" unique ("client_id");`);
    this.addSql(`create index "oauthClient_user_id_id_index" on "oauthClient" ("user_id_id");`);

    this.addSql(`create table "oauthRefreshToken" ("id" varchar(255) not null, "token" varchar(255) not null, "client_id_id" varchar(255) not null, "session_id_id" varchar(255) null, "user_id_id" varchar(255) not null, "reference_id" text null, "authorization_code_id" varchar(255) null, "resources" text null, "requested_user_info_claims" text null, "expires_at" timestamptz not null, "created_at" timestamptz not null, "revoked" timestamptz null, "rotated_at" timestamptz null, "rotation_replay_response" text null, "rotation_replay_expires_at" timestamptz null, "auth_time" timestamptz null, "confirmation" jsonb null, "scopes" text not null, primary key ("id"));`);
    this.addSql(`alter table "oauthRefreshToken" add constraint "oauthRefreshToken_token_unique" unique ("token");`);
    this.addSql(`create index "oauthRefreshToken_client_id_id_index" on "oauthRefreshToken" ("client_id_id");`);
    this.addSql(`create index "oauthRefreshToken_session_id_id_index" on "oauthRefreshToken" ("session_id_id");`);
    this.addSql(`create index "oauthRefreshToken_user_id_id_index" on "oauthRefreshToken" ("user_id_id");`);
    this.addSql(`create index "oauthRefreshToken_authorization_code_id_index" on "oauthRefreshToken" ("authorization_code_id");`);

    this.addSql(`create table "oauthConsent" ("id" varchar(255) not null, "client_id_id" varchar(255) not null, "user_id_id" varchar(255) null, "reference_id" text null, "resources" text null, "requested_user_info_claims" text null, "scopes" text not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "oauthConsent_client_id_id_index" on "oauthConsent" ("client_id_id");`);
    this.addSql(`create index "oauthConsent_user_id_id_index" on "oauthConsent" ("user_id_id");`);

    this.addSql(`create table "oauthClientResource" ("id" varchar(255) not null, "client_id_id" varchar(255) not null, "resource_id_id" varchar(255) not null, "metadata" jsonb null, "created_at" timestamptz null, primary key ("id"));`);
    this.addSql(`create index "oauthClientResource_client_id_id_index" on "oauthClientResource" ("client_id_id");`);
    this.addSql(`create index "oauthClientResource_resource_id_id_index" on "oauthClientResource" ("resource_id_id");`);
    this.addSql(`alter table "oauthClientResource" add constraint "oauthClientResource_client_id_id_resource_id_id_unique" unique ("client_id_id", "resource_id_id");`);

    this.addSql(`create table "oauthAccessToken" ("id" varchar(255) not null, "token" varchar(255) not null, "client_id_id" varchar(255) not null, "session_id_id" varchar(255) null, "user_id_id" varchar(255) null, "reference_id" text null, "authorization_code_id" varchar(255) null, "resources" text null, "requested_user_info_claims" text null, "refresh_id_id" varchar(255) null, "expires_at" timestamptz not null, "created_at" timestamptz not null, "revoked" timestamptz null, "confirmation" jsonb null, "scopes" text not null, primary key ("id"));`);
    this.addSql(`alter table "oauthAccessToken" add constraint "oauthAccessToken_token_unique" unique ("token");`);
    this.addSql(`create index "oauthAccessToken_client_id_id_index" on "oauthAccessToken" ("client_id_id");`);
    this.addSql(`create index "oauthAccessToken_session_id_id_index" on "oauthAccessToken" ("session_id_id");`);
    this.addSql(`create index "oauthAccessToken_user_id_id_index" on "oauthAccessToken" ("user_id_id");`);
    this.addSql(`create index "oauthAccessToken_authorization_code_id_index" on "oauthAccessToken" ("authorization_code_id");`);
    this.addSql(`create index "oauthAccessToken_refresh_id_id_index" on "oauthAccessToken" ("refresh_id_id");`);

    this.addSql(`create table "account" ("id" varchar(255) not null, "account_id" text not null, "provider_id" text not null, "user_id_id" varchar(255) not null, "access_token" text null, "refresh_token" text null, "id_token" text null, "access_token_expires_at" timestamptz null, "refresh_token_expires_at" timestamptz null, "scope" text null, "password" text null, "created_at" timestamptz not null, "updated_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "account_user_id_id_index" on "account" ("user_id_id");`);

    this.addSql(`create table "verification" ("id" varchar(255) not null, "identifier" varchar(255) not null, "value" text not null, "expires_at" timestamptz not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "verification_identifier_index" on "verification" ("identifier");`);

    this.addSql(`alter table "twoFactor" add constraint "twoFactor_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "session" add constraint "session_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "passkey" add constraint "passkey_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "oauthClient" add constraint "oauthClient_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "oauthRefreshToken" add constraint "oauthRefreshToken_client_id_id_foreign" foreign key ("client_id_id") references "oauthClient" ("client_id") on delete cascade;`);
    this.addSql(`alter table "oauthRefreshToken" add constraint "oauthRefreshToken_session_id_id_foreign" foreign key ("session_id_id") references "session" ("id") on delete set null;`);
    this.addSql(`alter table "oauthRefreshToken" add constraint "oauthRefreshToken_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "oauthConsent" add constraint "oauthConsent_client_id_id_foreign" foreign key ("client_id_id") references "oauthClient" ("client_id") on delete cascade;`);
    this.addSql(`alter table "oauthConsent" add constraint "oauthConsent_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "oauthClientResource" add constraint "oauthClientResource_client_id_id_foreign" foreign key ("client_id_id") references "oauthClient" ("client_id") on delete cascade;`);
    this.addSql(`alter table "oauthClientResource" add constraint "oauthClientResource_resource_id_id_foreign" foreign key ("resource_id_id") references "oauthResource" ("identifier") on delete cascade;`);

    this.addSql(`alter table "oauthAccessToken" add constraint "oauthAccessToken_client_id_id_foreign" foreign key ("client_id_id") references "oauthClient" ("client_id") on delete cascade;`);
    this.addSql(`alter table "oauthAccessToken" add constraint "oauthAccessToken_session_id_id_foreign" foreign key ("session_id_id") references "session" ("id") on delete set null;`);
    this.addSql(`alter table "oauthAccessToken" add constraint "oauthAccessToken_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);
    this.addSql(`alter table "oauthAccessToken" add constraint "oauthAccessToken_refresh_id_id_foreign" foreign key ("refresh_id_id") references "oauthRefreshToken" ("id") on delete cascade;`);

    this.addSql(`alter table "account" add constraint "account_user_id_id_foreign" foreign key ("user_id_id") references "user" ("id") on delete cascade;`);
  }

}
