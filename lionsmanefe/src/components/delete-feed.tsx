import { useMutation, useQueryClient } from '@tanstack/react-query';
import TrashIcon from '~icons/lucide/trash';

import {
  feedsControllerDeleteFeedMutation,
  feedsControllerGetFeedsQueryKey,
  foldersControllerGetFoldersQueryKey,
} from '#/client/@tanstack/react-query.gen.ts';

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
  const queryClient = useQueryClient();
  const deleteFeed = useMutation({
    ...feedsControllerDeleteFeedMutation(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedsControllerGetFeedsQueryKey() }),
        queryClient.invalidateQueries({ queryKey: foldersControllerGetFoldersQueryKey() }),
      ]);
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
