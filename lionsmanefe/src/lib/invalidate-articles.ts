import type { QueryClient } from '@tanstack/react-query';

import { articlesControllerGetArticlesInfiniteQueryKey } from '#/client/@tanstack/react-query.gen.ts';

/** Refetches every article list, including search results. */
export async function invalidateArticleLists(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: articlesControllerGetArticlesInfiniteQueryKey() }),
    // The generated search key requires a query, but this has to match every search.
    queryClient.invalidateQueries({ queryKey: [{ _id: 'articlesControllerSearchArticles' }] }),
  ]);
}
