import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { format } from 'date-fns';
import TwotoneErrorIcon from '~icons/ic/twotone-error';
import SolarStarBold from '~icons/solar/star-bold';
import SolarStarLinear from '~icons/solar/star-linear';

import { articlesControllerGetArticleOptions } from '#/client/@tanstack/react-query.gen.ts';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty.tsx';
import { useUpdateArticle } from '#/hooks/use-update-article';
import { BadgeOverflow } from '@/components/badge-overflow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/dash/$articleId')({
  component: ArticlePage,
});

function MediaItem({ url, type }: { url: string; type: string }) {
  if (type.startsWith('video/')) {
    return <video aria-label="Attached video" src={url} controls />;
  }
  if (type.startsWith('audio/')) {
    return <audio aria-label="Attached audio" src={url} controls />;
  }
  if (type.startsWith('image/')) {
    return <img alt="" src={url} />;
  }
  return <a href={url}>Download attachment</a>;
}

function ArticlePage() {
  const articleId = Route.useParams().articleId;
  const { data, isError } = useSuspenseQuery({
    ...articlesControllerGetArticleOptions({
      path: {
        id: articleId,
      },
    }),
  });

  const updateArticle = useUpdateArticle(articleId);

  const articleFeed =
    data.feedTitle && data.feedTitle.length > 20
      ? data.feedTitle.slice(0, 20) + '...'
      : data.feedTitle;

  if (isError) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TwotoneErrorIcon />
          </EmptyMedia>
          <EmptyTitle>No data</EmptyTitle>
          <EmptyDescription>No data found</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <article className="bg-card flex flex-col gap-6 rounded-xl border py-6 shadow-sm">
      <div className="m-6">
        <header>
          <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance">
            {data.title}
          </h1>
          <div className="flex scroll-m-20 items-center justify-center text-center text-3xl font-semibold tracking-tight first:mt-0">
            {data.isRead ? (
              <Button
                className="ml-2 rounded-full"
                onClick={() => updateArticle({ isRead: false })}
                size="sm"
                variant="secondary"
              >
                Read
              </Button>
            ) : (
              <Button
                className="ml-2 rounded-full"
                onClick={() => updateArticle({ isRead: true })}
                size="sm"
              >
                Unread
              </Button>
            )}
            {data.isStarred && (
              <Button
                onClick={() => updateArticle({ isStarred: false })}
                size="icon"
                variant="ghost"
              >
                <SolarStarBold />
              </Button>
            )}
            {!data.isStarred && (
              <Button
                onClick={() => updateArticle({ isStarred: true })}
                size="icon"
                variant="ghost"
              >
                <SolarStarLinear />
              </Button>
            )}
          </div>
          <div className="flex scroll-m-20 items-center justify-center py-1 text-center font-semibold tracking-tight">
            {data.authors?.join(', ')}
            <Badge className="ml-2" variant="outline">
              {articleFeed}
            </Badge>
          </div>
          <div className="flex scroll-m-20 flex-col py-1 text-center font-medium tracking-tight">
            <time dateTime={data.published!}>
              {format(new Date(data.published!), 'MMM d, yyyy HH:mm')}
            </time>
          </div>
        </header>
        <div className="prose dark:prose-invert prose-lg prose-headings:underline">
          {
            <div
              dangerouslySetInnerHTML={{
                __html:
                  data.fullArticleHtml ||
                  data.readableHtml ||
                  data.description ||
                  '<p>error loading</p>',
              }} // we clean this on the backend
            />
          }
        </div>
        <div className="flex flex-col items-center">
          {data.youtube ? (
            <iframe
              className="relative overflow-hidden"
              width="853"
              height="480"
              src={`https://www.youtube.com/embed/${data.youtube.videoId}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Embedded youtube"
            />
          ) : (
            []
          )}

          {data.image ? <img src={data.image!} /> : null}
          {data.enclosuresCollection.map((e) =>
            e.mimeType && e.mimeType !== 'application/octet-stream' ? (
              <MediaItem key={e.url} url={e.url} type={e.mimeType} />
            ) : null,
          )}
          {data.media?.map((m) =>
            m.url && m.type && m.type !== 'application/octet-stream' ? (
              <MediaItem key={m.url} url={m.url} type={m.type} />
            ) : null,
          )}
        </div>
        <footer className="flex flex-col items-center pt-8">
          {data.url ? (
            <a className="text-primary font-bold hover:underline" href={data.url}>
              Original article
            </a>
          ) : null}
          <div className="grid-flow-row pt-2">
            {
              //TODO: dynamic width
              data.categories && <BadgeOverflow items={data.categories} width={4} />
            }
          </div>
        </footer>
      </div>
    </article>
  );
}
