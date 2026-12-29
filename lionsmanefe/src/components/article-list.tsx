import { useInfiniteQuery } from '@tanstack/react-query';

import { articlesControllerGetArticlesInfiniteOptions } from '#/client/@tanstack/react-query.gen.ts';

import { ArticleFilterBar } from './article-filter-bar';
import { ArticleGrid, selectArticlePages } from './article-grid';
import { MarkAllRead } from './mark-all-read';
import { SearchBar } from './search-bar';

export type ArticleListProps = {
  feedId?: string;
  folderId?: string;
  status?: 'all' | 'unread' | 'read' | 'starred';
};

export default function ArticleList({ feedId, folderId, status }: ArticleListProps) {
  const articles = useInfiniteQuery({
    ...articlesControllerGetArticlesInfiniteOptions({
      query: {
        ...(folderId ? { folderId } : {}),
        ...(feedId ? { feedId } : {}),
        ...(status && status !== 'all' ? { status } : {}),
        length: 12,
      },
    }),
    initialPageParam: {},
    getNextPageParam: (lastPage) => lastPage.cursor,
    select: selectArticlePages,
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <ArticleFilterBar feedId={feedId} folderId={folderId} status={status} />
        <SearchBar />
        <MarkAllRead feedId={feedId} folderId={folderId} />
      </div>
      <ArticleGrid query={articles} emptyMessage="No articles found" />
    </>
  );
}
