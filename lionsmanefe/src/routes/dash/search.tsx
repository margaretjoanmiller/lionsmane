import { useInfiniteQuery } from '@tanstack/react-query';
import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { z } from 'zod';

import { articlesControllerSearchArticlesInfiniteOptions } from '#/client/@tanstack/react-query.gen.ts';

export const Route = createFileRoute('/dash/search')({
  validateSearch: z.object({
    q: z.string().min(2),
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q = '' } = Route.useSearch();
  const results = useInfiniteQuery({
    ...articlesControllerSearchArticlesInfiniteOptions({ query: { q, length: 12 } }),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.cursor,
    enabled: q.length >= 2,
  });
}
