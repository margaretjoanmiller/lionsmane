import { useForm } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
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
import { Dialog } from './ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from './ui/field';
import { Spinner } from './ui/spinner';

export default function EditFeed({ feedId, onClose }: { feedId: string; onClose: () => void }) {
  const queryClient = useQueryClient();

  const editFeedMutation = useMutation({
    ...feedsControllerUpdateFeedMutation(),
  });

  const form = useForm({
    defaultValues: {
      folderName: null as string | null,
    },
    validators: {
      onSubmit: zFeedsControllerUpdateFeedBody,
    },
    onSubmit: async ({ value }) => {
      editFeedMutation.mutate({
        path: {
          id: feedId,
        },
        body: {
          folderName: value.folderName,
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: feedsControllerGetFeedsQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: foldersControllerGetFoldersQueryKey(),
        }),
      ]);
    },
  });

  const folders = useQuery({
    ...foldersControllerGetFoldersOptions(),
  });

  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()}>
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
                  <FieldLabel htmlFor={field.name}>Edit feed</FieldLabel>
                  <Combobox
                    allowsEmptyCollection
                    allowsCustomValue
                    inputValue={field.state.value ?? ''}
                    onInputChange={(value) => field.handleChange(value)}
                    selectedKey={
                      folders.data?.find((folder) => folder.name === field.state.value)?.id ?? null
                    }
                    onSelectionChange={(key) => {
                      const folder = folders.data?.find((folder) => folder.id === key);
                      field.handleChange(folder?.name ?? '');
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
            Edit feed
          </Button>
        ) : (
          <Button type="submit" variant="secondary">
            Edit feed
          </Button>
        )}
      </form>
    </Dialog>
  );
}
