import { useForm } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  articlesControllerGetArticlesInfiniteQueryKey,
  feedsControllerGetFeedsOptions,
  feedsControllerGetFeedsQueryKey,
  feedsControllerUpdateFeedMutation,
  foldersControllerGetFoldersOptions,
  foldersControllerGetFoldersQueryKey,
} from '#/client/@tanstack/react-query.gen.ts';
import { zFeedsControllerUpdateFeedBody } from '#/client/zod.gen.ts';

import { Button } from './ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from './ui/combobox';
import { Dialog, DialogHeader, DialogTitle } from './ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from './ui/field';
import { Spinner } from './ui/spinner';

export default function EditFeed({ feedId, onClose }: { feedId: string; onClose: () => void }) {
  const queryClient = useQueryClient();

  // The sidebar has already loaded both of these, so they come from the cache.
  const feeds = useQuery(feedsControllerGetFeedsOptions());
  const folders = useQuery(foldersControllerGetFoldersOptions());

  const folderId = feeds.data?.find((feed) => feed.id === feedId)?.folderId;
  const currentFolderName = folders.data?.find((folder) => folder.id === folderId)?.name ?? null;

  const editFeedMutation = useMutation({
    ...feedsControllerUpdateFeedMutation(),
    onSuccess: async () => {
      onClose();
      toast.success('Feed updated');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedsControllerGetFeedsQueryKey() }),
        queryClient.invalidateQueries({ queryKey: foldersControllerGetFoldersQueryKey() }),
        // Folder pages list articles by folder, so moving a feed changes them too.
        queryClient.invalidateQueries({
          queryKey: articlesControllerGetArticlesInfiniteQueryKey(),
        }),
      ]);
    },
    onError: () => {
      toast.error('Failed to update feed');
    },
  });

  const form = useForm({
    defaultValues: {
      folderName: currentFolderName,
    },
    validators: {
      onSubmit: zFeedsControllerUpdateFeedBody,
    },
    onSubmit: ({ value }) => {
      editFeedMutation.mutate({
        path: { id: feedId },
        body: { folderName: value.folderName },
      });
    },
  });

  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()}>
      <DialogHeader>
        <DialogTitle>Edit feed</DialogTitle>
      </DialogHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field
            name="folderName"
            children={(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Folder (optional)</FieldLabel>
                  <Combobox
                    allowsEmptyCollection
                    allowsCustomValue
                    inputValue={field.state.value ?? ''}
                    // The API clears the folder on null and rejects an empty string.
                    onInputChange={(value) => field.handleChange(value || null)}
                    selectedKey={
                      folders.data?.find((folder) => folder.name === field.state.value)?.id ?? null
                    }
                    onSelectionChange={(key) => {
                      const folder = folders.data?.find((folder) => folder.id === key);
                      if (folder) field.handleChange(folder.name);
                    }}
                  >
                    <ComboboxInput
                      id={field.name}
                      onBlur={field.handleBlur}
                      placeholder="Select a folder"
                      type="text"
                    />
                    <ComboboxContent>
                      <ComboboxList
                        renderEmptyState={() => <ComboboxEmpty>No items found.</ComboboxEmpty>}
                      >
                        {folders.data?.map((item) => (
                          <ComboboxItem key={item.id} id={item.id}>
                            {item.name}
                          </ComboboxItem>
                        ))}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          />
        </FieldGroup>
        {editFeedMutation.isPending ? (
          <Button type="submit" variant="secondary" isDisabled>
            <Spinner data-icon="inline-start" />
            Save
          </Button>
        ) : (
          <Button type="submit" variant="secondary">
            Save
          </Button>
        )}
      </form>
    </Dialog>
  );
}
