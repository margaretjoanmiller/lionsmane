import { useQueryClient } from '@tanstack/react-query';

import {
  feedsControllerFeedCountsQueryKey,
  feedsControllerGetFeedsQueryKey,
  foldersControllerGetFoldersQueryKey,
} from '#/client/@tanstack/react-query.gen.ts';
import { invalidateArticleLists } from '#/lib/invalidate-articles.ts';

export function useInvalidateFeeds() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: feedsControllerGetFeedsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: foldersControllerGetFoldersQueryKey() }),
      queryClient.invalidateQueries({ queryKey: feedsControllerFeedCountsQueryKey() }),
      invalidateArticleLists(queryClient),
    ]);
  };
}
