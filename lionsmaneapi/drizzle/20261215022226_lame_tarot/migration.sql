DROP INDEX "articles_readable_text_index";--> statement-breakpoint
CREATE INDEX "articles_readable_text_index" ON "articles" USING pgroonga ("readable_text");