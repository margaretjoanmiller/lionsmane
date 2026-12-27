import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import TwotoneAllInboxIcon from '~icons/ic/twotone-all-inbox';

import { articlesControllerMarkAllAsReadMutation } from '#/client/@tanstack/react-query.gen.ts';
import { useInvalidateFeeds } from '#/hooks/use-invalidate-feeds.ts';

import { Button } from './ui/button';
import { Tooltip, TooltipTrigger } from './ui/tooltip';

export function MarkAllRead({ feedId, folderId }: { feedId?: string; folderId?: string }) {
  const invalidateFeeds = useInvalidateFeeds();

  const { mutate } = useMutation({
    ...articlesControllerMarkAllAsReadMutation(),
    onSuccess: () => invalidateFeeds(),
    onError: () => toast.error('Could not mark articles as read'),
  });

  const scope = folderId ? ' in folder' : feedId ? ' in feed' : '';
  const message = `Mark all articles${scope} as read`;

  return (
    <TooltipTrigger>
      <Button
        size="icon"
        variant="outline"
        onClick={() => {
          mutate({ query: { feedId, folderId } });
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
