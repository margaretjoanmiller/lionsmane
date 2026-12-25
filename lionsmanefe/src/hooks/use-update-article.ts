import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  articlesControllerGetArticleQueryKey,
  articlesControllerGetArticlesInfiniteQueryKey,
  articlesControllerUpdateArticleMutation,
  feedsControllerFeedCountsQueryKey,
} from '#/client/@tanstack/react-query.gen.ts';
import type { ArticlesControllerUpdateArticleData } from '#/client/types.gen.ts';

type ArticleChanges = ArticlesControllerUpdateArticleData['body'];

/** Returns a function that changes an article's read or starred state. */
export function useUpdateArticle(articleId: string) {
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    ...articlesControllerUpdateArticleMutation(),
    onSuccess: async (_data, { body: changes }) => {
      const invalidations = [
        queryClient.invalidateQueries({
          queryKey: articlesControllerGetArticleQueryKey({ path: { id: articleId } }),
        }),
        queryClient.invalidateQueries({
          queryKey: articlesControllerGetArticlesInfiniteQueryKey(),
        }),
      ];
      if (changes.isRead !== undefined) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: feedsControllerFeedCountsQueryKey() }),
        );
      }
      await Promise.all(invalidations);
    },
    onError: (error) => {
      toast.error('Failed to update article', { description: error.message });
    },
  });

  return (changes: ArticleChanges) => mutate({ path: { id: articleId }, body: changes });
}
