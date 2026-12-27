import { useMutation } from '@tanstack/react-query';
import { isDefined } from 'ts-extras';
import TwotoneAllInboxIcon from '~icons/ic/twotone-all-inbox';

import { articlesControllerMarkAllAsReadMutation } from '#/client/@tanstack/react-query.gen.ts';
import { useInvalidateFeeds } from '#/hooks/use-invalidate-feeds.ts';

import { Button } from './ui/button';
import { Tooltip, TooltipTrigger } from './ui/tooltip';

export function MarkAllRead({ isFolder, entityId }: { isFolder?: boolean; entityId?: string }) {
  const invalidateFeeds = useInvalidateFeeds();

  const { mutate } = useMutation({
    ...articlesControllerMarkAllAsReadMutation(),
  });

  let message: string;

  if (!isDefined(isFolder)) {
    message = 'Mark all articles as read';
  } else if (isFolder === true) {
    message = 'Mark all articles in folder as read';
  } else {
    message = 'Mark all articles in feed as read';
  }

  return (
    <TooltipTrigger>
      <Button
        className="justify-end"
        size="icon"
        variant="outline"
        onClick={async () => {
          if (!isDefined(isFolder)) {
            mutate({});
          } else if (isFolder === true) {
            mutate({
              query: {
                folderId: entityId,
              },
            });
          } else {
            mutate({
              query: {
                feedId: entityId,
              },
            });
          }
          await invalidateFeeds();
        }}
      >
        <TwotoneAllInboxIcon />
      </Button>
      <Tooltip>
        <p>{message}</p>
      </Tooltip>
    </TooltipTrigger>
  );
}
