import { z } from 'zod';

export const articleSchema = z.object({
  id: z.uuidv7(),
  title: z.string().nullish(),
  url: z.string().nullish(),
  feedTitle: z.string(),
  isRead: z.boolean().nullish(),
  isStarred: z.boolean().nullish(),
  isHidden: z.boolean().nullish(),
  isBlurred: z.boolean().nullish(),
  contentWarning: z.array(z.string()).nullish(),
  hash: z.string().nullish(),
  description: z.string().nullish(),
  rawContent: z.string().nullish(),
  readableHtml: z.string().nullish(),
  readableText: z.string().nullish(),
  excerpt: z.string().nullish(),
  fullArticleHtml: z.string().nullish(),
  fullArticleText: z.string().nullish(),
  keywords: z.array(z.string()).nullish(),
  published: z.iso.datetime().nullish(),
  updated: z.iso.datetime().nullish(),
  categories: z.array(z.string()).nullish(),
  authors: z.array(z.string()).nullish(),
  image: z.string().nullish(),
  imageAlt: z.string().nullish(),
  media: z
    .array(
      z.object({
        url: z.string().nullish(),
        fileSize: z.number().nullish(),
        type: z.string().nullish(),
        medium: z.string().nullish(),
        isDefault: z.boolean().nullish(),
        expression: z.string().nullish(),
        bitrate: z.number().nullish(),
        framerate: z.number().nullish(),
        samplingrate: z.number().nullish(),
        channels: z.number().nullish(),
        duration: z.number().nullish(),
        height: z.number().nullish(),
        width: z.number().nullish(),
        lang: z.string().nullish(),
      }),
    )
    .nullish(),
  enclosuresCollection: z.array(
    z.object({
      url: z.string(),
      mimeType: z.string().nullish(),
      size: z.int().nullish(),
    }),
  ),
  itunes: z
    .object({
      duration: z.number().nullish(),
      image: z.string().nullish(),
      explicit: z.boolean().nullish(),
      author: z.string().nullish(),
      title: z.string().nullish(),
      episode: z.number().nullish(),
      season: z.number().nullish(),
      episodeType: z.string().nullish(),
      block: z.boolean().nullish(),
      summary: z.string().nullish(),
      subtitle: z.string().nullish(),
      keywords: z.array(z.string()).nullish(),
    })
    .nullish(),
  youtube: z
    .object({
      videoId: z.string().nullish(),
      channelId: z.string().nullish(),
    })
    .nullish(),
});

export type ArticleOut = z.infer<typeof articleSchema>;

export const articleMinimal = articleSchema.omit({
  rawContent: true,
  fullArticleHtml: true,
  fullArticleText: true,
  readableHtml: true,
  readableText: true,
});

export type ArticleMinimal = z.infer<typeof articleMinimal>;

export const newArticleSchema = articleSchema
  .omit({
    id: true,
    excerpt: true,
    itunes: true,
    youtube: true,
    keywords: true,
    feedTitle: true,
    isBlurred: true,
    isRead: true,
    isHidden: true,
    isStarred: true,
    contentWarning: true,
    enclosuresCollection: true,
  })
  .extend({
    published: z.date().nullish(),
    updated: z.date().nullish(),
  });

export type NewArticle = z.infer<typeof newArticleSchema>;

export const articleList = z.object({
  articles: z.array(articleSchema),
  cursor: z.string().nullable(),
});

export type ArticleList = z.infer<typeof articleList>;

export const updateArticleSchema = z.object({
  isStarred: z.boolean().optional(),
  isRead: z.boolean().optional(),
});

export type UpdateArticle = z.infer<typeof updateArticleSchema>;

export type ArticleListResponse = z.infer<typeof articleList>;
