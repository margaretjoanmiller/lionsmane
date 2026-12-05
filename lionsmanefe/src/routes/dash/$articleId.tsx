import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { format } from 'date-fns';
import {
  articlesControllerGetArticleOptions,
  articlesControllerGetArticleQueryKey,
  articlesControllerUpdateArticleMutation,
} from '#/client/@tanstack/react-query.gen.ts';
import { BadgeOverflow } from '@/components/badge-overflow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import SolarStarBold from '~icons/solar/star-bold';
import SolarStarLinear from '~icons/solar/star-linear';

export const Route = createFileRoute('/dash/$articleId')({
  component: ArticlePage,
});

function ArticlePage() {
  const articleId = Route.useParams().articleId;
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery({
    ...articlesControllerGetArticleOptions({
      path: {
        id: articleId,
      },
    }),
  });

  const { mutate } = useMutation({
    ...articlesControllerUpdateArticleMutation(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: articlesControllerGetArticleQueryKey({
          path: {
            id: articleId,
          },
        }),
      });
    },
  });

  function markUnread() {
    mutate({
      path: { id: data.id },
      body: {
        isRead: false,
      },
    });
  }

  function markRead() {
    mutate({
      path: { id: data.id },
      body: {
        isRead: true,
      },
    });
  }

  const articleFeed =
    data.feedTitle && data.feedTitle.length > 20
      ? data.feedTitle.slice(0, 20) + '...'
      : data.feedTitle;

  return (
    <article className="bg-card flex flex-col gap-6 rounded-xl border py-6 shadow-sm">
      <div className="m-6">
        <header>
          <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance">
            {data.title}
          </h1>
          <h2 className="scroll-m-20 text-center text-3xl font-semibold tracking-tight first:mt-0">
            {data.isRead ? (
              <Button
                className="ml-2"
                onClick={markUnread}
                size="sm"
                variant="ghost"
              >
                <Badge variant="outline">Read</Badge>
              </Button>
            ) : (
              <Button className="ml-2" onClick={markRead} size="sm">
                <Badge>Unread</Badge>
              </Button>
            )}
            {data.isStarred && (
              <Button
                onClick={() =>
                  mutate({
                    path: {
                      id: data.id,
                    },
                    body: {
                      isRead: data.isRead || false,
                      isStarred: false,
                    },
                  })
                }
                size="icon"
                variant="ghost"
              >
                <SolarStarBold />
              </Button>
            )}
            {!data.isStarred && (
              <Button
                onClick={() =>
                  mutate({
                    path: {
                      id: data.id,
                    },
                    body: {
                      isRead: data.isRead || false,
                      isStarred: true,
                    },
                  })
                }
                size="icon"
                variant="ghost"
              >
                <SolarStarLinear />
              </Button>
            )}
          </h2>
          <h3 className="scroll-m-20 py-1 text-center font-semibold tracking-tight">
            {data.authors?.join(', ')}
            <Badge className="ml-2" variant="outline">
              {articleFeed}
            </Badge>
          </h3>
          <h4 className="flex scroll-m-20 flex-col py-1 text-center font-medium tracking-tight">
            <time dateTime={data.published!}>
              {format(new Date(data.published!), 'MMM d, yyyy HH:mm')}
            </time>
          </h4>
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

          {data.enclosuresCollection?.map((e) => {
            if (e.mimeType && e.mimeType !== 'application/octet-stream')
              if (e.mimeType.startsWith('video/')) {
                return (
                  <video
                    aria-label="enclosure video did not include alt text"
                    src={e.url}
                    controls
                  />
                );
              } else if (e.mimeType.startsWith('audio/')) {
                return (
                  <audio
                    aria-label="enclosure audio did not include alt text"
                    src={e.url}
                    controls
                  />
                );
              } else if (e.mimeType.startsWith('image/')) {
                return (
                  <img
                    aria-label="enclosure image did not include alt text"
                    src={e.url}
                  />
                );
              } else {
                return (
                  <img
                    aria-label="enclosure image did not include alt text"
                    src={e.url}
                  />
                );
              }
          })}
          {data.media?.map((e) => {
            if (e.type && e.type !== 'application/octet-stream')
              if (e.type.startsWith('video/')) {
                return (
                  <video
                    aria-label="enclosure video did not include alt text"
                    src={e.url!}
                    controls
                  />
                );
              } else if (e.type.startsWith('audio/')) {
                return (
                  <audio
                    aria-label="enclosure audio did not include alt text"
                    src={e.url!}
                    controls
                  />
                );
              } else if (e.type.startsWith('image/')) {
                return (
                  <img
                    aria-label="enclosure image did not include alt text"
                    src={e.url!}
                  />
                );
              } else {
                return (
                  <img
                    aria-label="enclosure image did not include alt text"
                    src={e.url!}
                  />
                );
              }
          })}
        </div>
        <footer className="flex flex-col items-center pt-8">
          <a
            className="text-primary font-bold hover:underline"
            href={data.url!}
          >
            Original article
          </a>
          <div className="grid-flow-row pt-2">
            {
              //TODO: dynamic width
              data.categories && (
                <BadgeOverflow items={data.categories} width={4} />
              )
            }
          </div>
        </footer>
      </div>
    </article>
  );
}
