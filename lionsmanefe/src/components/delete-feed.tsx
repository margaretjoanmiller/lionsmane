import { useMutation } from '@tanstack/react-query';
import { useMatchRoute, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import TrashIcon from '~icons/lucide/trash';

import { feedsControllerDeleteFeedMutation } from '#/client/@tanstack/react-query.gen.ts';
import { useInvalidateFeeds } from '#/hooks/use-invalidate-feeds.ts';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from './ui/alert-dialog';

export default function DeleteFeed({ feedId, onClose }: { feedId: string; onClose: () => void }) {
  const invalidateFeeds = useInvalidateFeeds();
  const navigate = useNavigate();
  const matchRoute = useMatchRoute();
  const deleteFeed = useMutation({
    ...feedsControllerDeleteFeedMutation(),
    onSuccess: async () => {
      if (
        matchRoute({
          to: '/dash/feed/$id',
          params: {
            id: feedId,
          },
        })
      ) {
        await navigate({ to: '/dash' });
      }
      await invalidateFeeds();
    },
    onError: () => {
      toast.error('Error deleting feed');
    },
  });

  return (
    <AlertDialog size="sm" isOpen onOpenChange={(open) => !open && onClose()}>
      <AlertDialogHeader>
        <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
          <TrashIcon />
        </AlertDialogMedia>
        <AlertDialogTitle>Unsubscribe from feed?</AlertDialogTitle>
        <AlertDialogDescription>This will unsubscribe you from this feed.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          onClick={() => deleteFeed.mutate({ path: { id: feedId } })}
        >
          Delete
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialog>
  );
}
