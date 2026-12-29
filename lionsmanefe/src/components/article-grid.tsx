import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import DesertIslandIcon from '~icons/noto/desert-island';

import type { ArticlesControllerGetArticlesResponse } from '#/client/types.gen.ts';

import { ArticleCard } from './article-card';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from './ui/empty';
import { Skeleton } from './ui/skeleton';

const SKELETON_COUNT = 9;

function ArticleCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Skeleton className="h-5 w-3/4" />
        </CardTitle>
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="aspect-video w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );
}

type ArticlePages = InfiniteData<ArticlesControllerGetArticlesResponse>;

/** Pass as `select`: useInfiniteQuery can't infer the page type from the generated options. */
export const selectArticlePages = (data: ArticlePages) => data;

export type ArticleGridProps = {
  query: UseInfiniteQueryResult<ArticlePages>;
  emptyMessage: string;
};

/** Shows the loading, error, empty and loaded states of a paginated article query. */
export function ArticleGrid({ query, emptyMessage }: ArticleGridProps) {
  const { data, isError, isFetching, isFetchNextPageError, hasNextPage, fetchNextPage, refetch } =
    query;

  // Checked before isError so a failed refetch keeps showing the articles we have.
  if (data) {
    const articles = data.pages.flatMap((page) => page.articles);

    if (articles.length === 0) {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <DesertIslandIcon height="1em" />
            </EmptyMedia>
            <EmptyTitle>{emptyMessage}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      );
    }

    return (
      <>
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard article={article} key={article.id} />
          ))}
        </div>
        {isFetchNextPageError && (
          <p role="alert" className="text-destructive text-center text-sm">
            Could not load more articles
          </p>
        )}
        {hasNextPage && (
          <Button isDisabled={isFetching} onClick={() => fetchNextPage()}>
            {isFetching ? 'Loading...' : 'Load More'}
          </Button>
        )}
      </>
    );
  }

  if (isError) {
    return (
      <Empty role="alert">
        <EmptyHeader>
          <EmptyTitle>Could not load articles</EmptyTitle>
        </EmptyHeader>
        <Button isDisabled={isFetching} onClick={() => refetch()} variant="outline">
          Try again
        </Button>
      </Empty>
    );
  }

  return (
    <div className="grid auto-rows-min gap-4 md:grid-cols-3">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}
