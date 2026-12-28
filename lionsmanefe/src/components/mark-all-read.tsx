import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import TwotoneAllInboxIcon from '~icons/ic/twotone-all-inbox';

import { articlesControllerMarkAllAsReadMutation } from '#/client/@tanstack/react-query.gen.ts';
import { useInvalidateFeeds } from '#/hooks/use-invalidate-feeds.ts';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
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
    <AlertDialogTrigger>
      <TooltipTrigger>
        <Button size="icon" variant="outline">
          <TwotoneAllInboxIcon />
        </Button>
        <Tooltip>
          <p>{message}</p>
        </Tooltip>
      </TooltipTrigger>
      <AlertDialog>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will {message.toLowerCase()}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              mutate({ query: { feedId, folderId } });
            }}
          >
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
    </AlertDialogTrigger>
  );
}
