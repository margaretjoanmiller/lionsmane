CREATE TYPE "filterAction" AS ENUM('blur', 'hide', 'mark_read');--> statement-breakpoint
CREATE TABLE "account" (
	"id" varchar(255) PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "apikey" (
	"id" varchar(255) PRIMARY KEY,
	"config_id" varchar(255) DEFAULT 'default' NOT NULL,
	"name" text,
	"start" text,
	"reference_id" varchar(255) NOT NULL,
	"prefix" text,
	"key" varchar(255) NOT NULL,
	"refill_interval" integer,
	"refill_amount" integer,
	"last_refill_at" timestamp with time zone,
	"enabled" boolean DEFAULT true,
	"rate_limit_enabled" boolean DEFAULT true,
	"rate_limit_time_window" integer DEFAULT 86400000,
	"rate_limit_max" integer DEFAULT 10,
	"request_count" integer DEFAULT 0,
	"remaining" integer,
	"last_request" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"permissions" text,
	"metadata" text
);
--> statement-breakpoint
CREATE TABLE "applied_rules" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"userId" varchar(255) NOT NULL,
	"articleId" uuid NOT NULL,
	"rule_id" uuid NOT NULL,
	"applied_at" timestamp(6) DEFAULT now() NOT NULL,
	"action" "filterAction" NOT NULL,
	"content_warning" varchar(256),
	"is_undone" boolean NOT NULL,
	"undone_at" timestamp(6)
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"title" text,
	"url" text,
	"hash" varchar(64) NOT NULL,
	"description" text,
	"raw_content" text,
	"readable_html" text,
	"readable_text" text,
	"full_article_html" text,
	"full_article_text" text,
	"keywords" varchar[],
	"published" timestamp with time zone,
	"updated" timestamp with time zone,
	"categories" text[],
	"authors" text[],
	"image" text,
	"image_alt" text,
	"media" jsonb,
	"itunes" jsonb,
	"youtube" jsonb,
	"feed_id" uuid NOT NULL,
	CONSTRAINT "articles_hash_feed_id_unique" UNIQUE("hash","feed_id")
);
--> statement-breakpoint
CREATE TABLE "enclosures" (
	"id" serial PRIMARY KEY,
	"article_id" uuid NOT NULL,
	"url" text NOT NULL,
	"size" integer,
	"mime_type" varchar(256),
	"media_progression" integer
);
--> statement-breakpoint
CREATE TABLE "feeds" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"title" text NOT NULL,
	"subtitle" text,
	"url" text NOT NULL CONSTRAINT "feeds_url_unique" UNIQUE,
	"site_url" text NOT NULL,
	"etag_header" varchar(256),
	"last_modified_header" varchar(256),
	"parsing_error_message" varchar(256),
	"parsing_error_count" integer DEFAULT 0 NOT NULL,
	"user_agent" varchar(256),
	"crawler" boolean DEFAULT false NOT NULL,
	"last_checked" timestamp(6) NOT NULL,
	"updated" timestamp with time zone,
	"categories" varchar[] NOT NULL,
	"itunes" jsonb,
	"youtube" jsonb,
	"favicon" text,
	"icon" varchar(255),
	"fetch_interval_minutes" integer DEFAULT 45 NOT NULL,
	"next_fetch_at" timestamp(6) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "folders" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(100) NOT NULL,
	"user_id" varchar(255) NOT NULL,
	CONSTRAINT "folders_name_user_id_unique" UNIQUE("name","user_id")
);
--> statement-breakpoint
CREATE TABLE "jwks" (
	"id" varchar(255) PRIMARY KEY,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone,
	"alg" text,
	"crv" text
);
--> statement-breakpoint
CREATE TABLE "oauthAccessToken" (
	"id" varchar(255) PRIMARY KEY,
	"token" varchar(255) NOT NULL CONSTRAINT "oauthAccessToken_token_unique" UNIQUE,
	"client_id" varchar(255) NOT NULL,
	"session_id" varchar(255),
	"user_id" varchar(255),
	"reference_id" text,
	"authorization_code_id" varchar(255),
	"resources" text[],
	"requested_user_info_claims" text[],
	"refresh_id" varchar(255),
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"revoked" timestamp with time zone,
	"confirmation" jsonb,
	"scopes" text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oauthClient" (
	"id" varchar(255) PRIMARY KEY,
	"client_id" varchar(255) NOT NULL CONSTRAINT "oauthClient_client_id_unique" UNIQUE,
	"client_secret" text,
	"client_discovery_id" text,
	"disabled" boolean DEFAULT false,
	"skip_consent" boolean,
	"enable_end_session" boolean,
	"subject_type" text,
	"scopes" text[],
	"client_credentials_scopes" text[] DEFAULT '{}'::text[],
	"user_id" varchar(255),
	"created_at" timestamp with time zone,
	"updated_at" timestamp with time zone,
	"name" text,
	"uri" text,
	"icon" text,
	"contacts" text[],
	"tos" text,
	"policy" text,
	"software_id" text,
	"software_version" text,
	"software_statement" text,
	"redirect_uris" text[] NOT NULL,
	"post_logout_redirect_uris" text[],
	"backchannel_logout_uri" text,
	"backchannel_logout_session_required" boolean,
	"token_endpoint_auth_method" text,
	"application_type" text,
	"jwks" text,
	"jwks_uri" text,
	"grant_types" text[],
	"response_types" text[],
	"require_pkce" boolean,
	"dpop_bound_access_tokens" boolean DEFAULT false,
	"reference_id" text,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "oauthClientAssertion" (
	"id" varchar(255) PRIMARY KEY,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oauthClientResource" (
	"id" varchar(255) PRIMARY KEY,
	"client_id" varchar(255) NOT NULL,
	"resource_id" varchar(255) NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone,
	CONSTRAINT "oauthClientResource_client_id_id_resource_id_id_unique" UNIQUE("client_id","resource_id")
);
--> statement-breakpoint
CREATE TABLE "oauthConsent" (
	"id" varchar(255) PRIMARY KEY,
	"client_id" varchar(255) NOT NULL,
	"user_id" varchar(255),
	"reference_id" text,
	"resources" text[],
	"requested_user_info_claims" text[],
	"scopes" text[] NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oauthRefreshToken" (
	"id" varchar(255) PRIMARY KEY,
	"token" varchar(255) NOT NULL CONSTRAINT "oauthRefreshToken_token_unique" UNIQUE,
	"client_id" varchar(255) NOT NULL,
	"session_id" varchar(255),
	"user_id" varchar(255) NOT NULL,
	"reference_id" text,
	"authorization_code_id" varchar(255),
	"resources" text[],
	"requested_user_info_claims" text[],
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"revoked" timestamp with time zone,
	"rotated_at" timestamp with time zone,
	"rotation_replay_response" text,
	"rotation_replay_expires_at" timestamp with time zone,
	"auth_time" timestamp with time zone,
	"confirmation" jsonb,
	"scopes" text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oauthResource" (
	"id" varchar(255) PRIMARY KEY,
	"identifier" varchar(255) NOT NULL CONSTRAINT "oauthResource_identifier_unique" UNIQUE,
	"name" text NOT NULL,
	"access_token_ttl" integer,
	"refresh_token_ttl" integer,
	"signing_algorithm" text,
	"signing_key_id" text,
	"allowed_scopes" text[],
	"custom_claims" jsonb,
	"dpop_bound_access_tokens_required" boolean DEFAULT false,
	"disabled" boolean DEFAULT false,
	"created_at" timestamp with time zone,
	"updated_at" timestamp with time zone,
	"policy_version" integer DEFAULT 1,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "passkey" (
	"id" varchar(255) PRIMARY KEY,
	"name" text,
	"public_key" text NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"credential_id" varchar(255) NOT NULL,
	"counter" integer NOT NULL,
	"device_type" text NOT NULL,
	"backed_up" boolean NOT NULL,
	"transports" text,
	"created_at" timestamp with time zone,
	"aaguid" text
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" varchar(255) PRIMARY KEY,
	"expires_at" timestamp with time zone NOT NULL,
	"token" varchar(255) NOT NULL CONSTRAINT "session_token_unique" UNIQUE,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"user_id" varchar(255),
	"feed_id" uuid,
	"description" text,
	"folder_id" uuid,
	CONSTRAINT "subscriptions_pkey" PRIMARY KEY("user_id","feed_id")
);
--> statement-breakpoint
CREATE TABLE "twoFactor" (
	"id" varchar(255) PRIMARY KEY,
	"secret" varchar(255) NOT NULL,
	"backup_codes" text NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"verified" boolean DEFAULT true,
	"failed_verification_count" integer DEFAULT 0,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" varchar(255) PRIMARY KEY,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL CONSTRAINT "user_email_unique" UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"two_factor_enabled" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "user_article_states" (
	"userId" varchar(255),
	"articleId" uuid,
	"is_read" boolean DEFAULT false NOT NULL,
	"is_starred" boolean DEFAULT false NOT NULL,
	"is_blurred" boolean DEFAULT false NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"content_warning" varchar[],
	CONSTRAINT "user_article_states_pkey" PRIMARY KEY("userId","articleId")
);
--> statement-breakpoint
CREATE TABLE "user_filters" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(256),
	"userId" varchar(255) NOT NULL,
	"conditions" jsonb NOT NULL,
	"action" jsonb NOT NULL,
	"enabled" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" varchar(255) PRIMARY KEY,
	"identifier" varchar(255) NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_user_id_id_index" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "apikey_config_id_index" ON "apikey" ("config_id");--> statement-breakpoint
CREATE INDEX "apikey_key_index" ON "apikey" ("key");--> statement-breakpoint
CREATE INDEX "apikey_reference_id_index" ON "apikey" ("reference_id");--> statement-breakpoint
CREATE INDEX "applied_rules_articleId_index" ON "applied_rules" ("articleId");--> statement-breakpoint
CREATE INDEX "articles_feed_id_published_id_index" ON "articles" ("feed_id","published","id");--> statement-breakpoint
CREATE INDEX "articles_feed_id_url_index" ON "articles" ("feed_id","url");--> statement-breakpoint
CREATE INDEX "articles_published_id_index" ON "articles" ("published","id");--> statement-breakpoint
CREATE INDEX "articles_readable_text_index" ON "articles" USING gin (to_tsvector('simple'::regconfig, readable_text));--> statement-breakpoint
CREATE INDEX "enclosures_article_id_index" ON "enclosures" ("article_id");--> statement-breakpoint
CREATE INDEX "feeds_last_checked_index" ON "feeds" ("last_checked");--> statement-breakpoint
CREATE INDEX "feeds_next_fetch_at_index" ON "feeds" ("next_fetch_at");--> statement-breakpoint
CREATE INDEX "feeds_url_index" ON "feeds" ("url");--> statement-breakpoint
CREATE INDEX "oauthAccessToken_authorization_code_id_index" ON "oauthAccessToken" ("authorization_code_id");--> statement-breakpoint
CREATE INDEX "oauthAccessToken_client_id_id_index" ON "oauthAccessToken" ("client_id");--> statement-breakpoint
CREATE INDEX "oauthAccessToken_refresh_id_id_index" ON "oauthAccessToken" ("refresh_id");--> statement-breakpoint
CREATE INDEX "oauthAccessToken_session_id_id_index" ON "oauthAccessToken" ("session_id");--> statement-breakpoint
CREATE INDEX "oauthAccessToken_user_id_id_index" ON "oauthAccessToken" ("user_id");--> statement-breakpoint
CREATE INDEX "oauthClient_user_id_id_index" ON "oauthClient" ("user_id");--> statement-breakpoint
CREATE INDEX "oauthClientResource_client_id_id_index" ON "oauthClientResource" ("client_id");--> statement-breakpoint
CREATE INDEX "oauthClientResource_resource_id_id_index" ON "oauthClientResource" ("resource_id");--> statement-breakpoint
CREATE INDEX "oauthConsent_client_id_id_index" ON "oauthConsent" ("client_id");--> statement-breakpoint
CREATE INDEX "oauthConsent_user_id_id_index" ON "oauthConsent" ("user_id");--> statement-breakpoint
CREATE INDEX "oauthRefreshToken_authorization_code_id_index" ON "oauthRefreshToken" ("authorization_code_id");--> statement-breakpoint
CREATE INDEX "oauthRefreshToken_client_id_id_index" ON "oauthRefreshToken" ("client_id");--> statement-breakpoint
CREATE INDEX "oauthRefreshToken_session_id_id_index" ON "oauthRefreshToken" ("session_id");--> statement-breakpoint
CREATE INDEX "oauthRefreshToken_user_id_id_index" ON "oauthRefreshToken" ("user_id");--> statement-breakpoint
CREATE INDEX "passkey_credential_id_index" ON "passkey" ("credential_id");--> statement-breakpoint
CREATE INDEX "passkey_user_id_id_index" ON "passkey" ("user_id");--> statement-breakpoint
CREATE INDEX "session_user_id_id_index" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "subscriptions_feed_id_index" ON "subscriptions" ("feed_id");--> statement-breakpoint
CREATE INDEX "subscriptions_user_id_index" ON "subscriptions" ("user_id");--> statement-breakpoint
CREATE INDEX "twoFactor_secret_index" ON "twoFactor" ("secret");--> statement-breakpoint
CREATE INDEX "twoFactor_user_id_id_index" ON "twoFactor" ("user_id");--> statement-breakpoint
CREATE INDEX "user_article_states_articleId_userId_index" ON "user_article_states" ("articleId","userId");--> statement-breakpoint
CREATE INDEX "user_article_states_userId_articleId_index" ON "user_article_states" ("userId","articleId") WHERE (is_starred = true);--> statement-breakpoint
CREATE INDEX "user_filters_userId_index" ON "user_filters" ("userId");--> statement-breakpoint
CREATE INDEX "verification_identifier_index" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applied_rules" ADD CONSTRAINT "applied_rules_articleId_foreign" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applied_rules" ADD CONSTRAINT "applied_rules_rule_id_id_foreign" FOREIGN KEY ("rule_id") REFERENCES "user_filters"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applied_rules" ADD CONSTRAINT "applied_rules_userId_foreign" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_feed_id_foreign" FOREIGN KEY ("feed_id") REFERENCES "feeds"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "enclosures" ADD CONSTRAINT "enclosures_article_id_foreign" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "folders" ADD CONSTRAINT "folders_user_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "oauthAccessToken" ADD CONSTRAINT "oauthAccessToken_client_id_id_foreign" FOREIGN KEY ("client_id") REFERENCES "oauthClient"("client_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthAccessToken" ADD CONSTRAINT "oauthAccessToken_refresh_id_id_foreign" FOREIGN KEY ("refresh_id") REFERENCES "oauthRefreshToken"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthAccessToken" ADD CONSTRAINT "oauthAccessToken_session_id_id_foreign" FOREIGN KEY ("session_id") REFERENCES "session"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "oauthAccessToken" ADD CONSTRAINT "oauthAccessToken_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthClient" ADD CONSTRAINT "oauthClient_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthClientResource" ADD CONSTRAINT "oauthClientResource_client_id_id_foreign" FOREIGN KEY ("client_id") REFERENCES "oauthClient"("client_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthClientResource" ADD CONSTRAINT "oauthClientResource_resource_id_id_foreign" FOREIGN KEY ("resource_id") REFERENCES "oauthResource"("identifier") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthConsent" ADD CONSTRAINT "oauthConsent_client_id_id_foreign" FOREIGN KEY ("client_id") REFERENCES "oauthClient"("client_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthConsent" ADD CONSTRAINT "oauthConsent_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthRefreshToken" ADD CONSTRAINT "oauthRefreshToken_client_id_id_foreign" FOREIGN KEY ("client_id") REFERENCES "oauthClient"("client_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "oauthRefreshToken" ADD CONSTRAINT "oauthRefreshToken_session_id_id_foreign" FOREIGN KEY ("session_id") REFERENCES "session"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "oauthRefreshToken" ADD CONSTRAINT "oauthRefreshToken_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "passkey" ADD CONSTRAINT "passkey_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_feed_id_foreign" FOREIGN KEY ("feed_id") REFERENCES "feeds"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_folder_id_foreign" FOREIGN KEY ("folder_id") REFERENCES "folders"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "twoFactor" ADD CONSTRAINT "twoFactor_user_id_id_foreign" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_article_states" ADD CONSTRAINT "user_article_states_articleId_foreign" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_article_states" ADD CONSTRAINT "user_article_states_userId_foreign" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_filters" ADD CONSTRAINT "user_filters_userId_foreign" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
CREATE VIEW "feed_unread_counts" AS (SELECT s.user_id, a.feed_id, count(*)::integer AS unread_count FROM subscriptions s JOIN articles a ON a.feed_id = s.feed_id LEFT JOIN user_article_states uas ON uas."articleId" = a.id AND uas."userId"::text = s.user_id::text AND uas.is_read = true WHERE uas."articleId" IS NULL GROUP BY s.user_id, a.feed_id);--> statement-breakpoint
CREATE VIEW "user_articles" AS (SELECT a.id, a.title, a.url, a.hash, a.description, a.raw_content, a.readable_html, a.readable_text, a.full_article_html, a.full_article_text, a.keywords, a.published, a.updated, a.categories, a.authors, a.image, a.image_alt, a.media, a.itunes, a.youtube, a.feed_id, f.title AS feed_title, s.user_id, s.folder_id, COALESCE(uas.is_read, false) AS is_read, COALESCE(uas.is_starred, false) AS is_starred, COALESCE(uas.is_hidden, false) AS is_hidden, COALESCE(uas.is_blurred, false) AS is_blurred, uas.content_warning, COALESCE(( SELECT jsonb_agg(jsonb_build_object('url', e.url, 'mimeType', e.mime_type, 'size', e.size) ORDER BY e.id) AS jsonb_agg FROM enclosures e WHERE e.article_id = a.id), '[]'::jsonb) AS enclosures FROM articles a JOIN subscriptions s ON s.feed_id = a.feed_id JOIN feeds f ON f.id = a.feed_id LEFT JOIN user_article_states uas ON uas."articleId" = a.id AND uas."userId"::text = s.user_id::text);