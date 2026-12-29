import { useInfiniteQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import TwotoneErrorIcon from '~icons/ic/twotone-error';

import { articlesControllerSearchArticlesInfiniteOptions } from '#/client/@tanstack/react-query.gen.ts';
import { ArticleGrid, selectArticlePages } from '#/components/article-grid.tsx';
import { SearchBar } from '#/components/search-bar.tsx';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '#/components/ui/empty.tsx';

export const Route = createFileRoute('/dash/search')({
  validateSearch: z.object({
    q: z.coerce.string().trim().optional(),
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
    select: selectArticlePages,
  });

  return (
    <>
      <SearchBar initialQuery={q} />
      {q.length < 2 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TwotoneErrorIcon />
            </EmptyMedia>
            <EmptyTitle>Enter at least two characters</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <ArticleGrid query={results} emptyMessage={`No results found for ${q}`} />
      )}
    </>
  );
}
