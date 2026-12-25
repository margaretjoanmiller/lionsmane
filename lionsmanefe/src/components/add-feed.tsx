import { useForm } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import AddOutlineIcon from '~icons/basil/add-outline';

import {
  feedsControllerDiscoverFeedMutation,
  feedsControllerFeedCountsQueryKey,
  feedsControllerGetFeedsQueryKey,
  feedsControllerNewFeedMutation,
  foldersControllerGetFoldersOptions,
  foldersControllerGetFoldersQueryKey,
} from '#/client/@tanstack/react-query.gen.ts';

import { Button } from './ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from './ui/combobox';
import { Dialog, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import { NativeSelect, NativeSelectOption } from './ui/native-select';
import { SidebarMenuButton } from './ui/sidebar';
import { Spinner } from './ui/spinner';

const discoverSchema = z.object({
  url: z.url(),
});

export function AddFeed() {
  const [step, setStep] = useState(0);
  const [discovered, setDiscovered] = useState<
    Array<{ format: string; title: string | null; url: string }>
  >([]);

  const [isOpen, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const discoverFeeds = useMutation({
    ...feedsControllerDiscoverFeedMutation(),
    onError: () => {
      toast.error('No feeds found', { description: 'Check the URL and try again.' });
    },
  });
  const createFeed = useMutation({
    ...feedsControllerNewFeedMutation(),
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: feedsControllerGetFeedsQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: feedsControllerFeedCountsQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: foldersControllerGetFoldersQueryKey(),
        }),
      ]);
      toast.success('Added feed');
      form.reset();
      setStep(0);
      setDiscovered([]);
      setOpen(false);
    },
    onError: () => {
      toast.error('Failed to add feed');
    },
  });

  const folders = useQuery({
    ...foldersControllerGetFoldersOptions(),
  });

  const form = useForm({
    defaultValues: {
      step1: {
        url: '',
      },
      step2: {
        url: '',
        folderName: '',
      },
    },
    onSubmit: ({ value }) => {
      createFeed.mutate({
        body: {
          url: value.step2.url,
          folderName: value.step2.folderName || null,
        },
      });
    },
  });

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <SidebarMenuButton variant="outline" tooltip="Add feed" onClick={() => setOpen(true)}>
        <span className="group-data-[collapsible=icon]:sr-only">Add feed</span>
        <AddOutlineIcon />
      </SidebarMenuButton>
      <Dialog>
        {step === 0 ? (
          <form.FormGroup
            name="step1"
            onGroupSubmit={(f) => {
              discoverFeeds.mutate(
                {
                  body: {
                    url: f.value.url,
                  },
                },
                {
                  onSuccess: (data) => {
                    setDiscovered(data);
                    if (data[0]) {
                      form.setFieldValue('step2.url', data[0].url);
                    }
                    setStep(1);
                  },
                },
              );
            }}
            validators={{ onChange: discoverSchema }}
            children={(group) => (
              // Use `group.handleSubmit()` to submit the sub-form, but not the parent form
              <>
                <DialogHeader>
                  <DialogTitle>Discover feeds</DialogTitle>
                  <DialogDescription>Discover new feeds from a URL</DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    group.handleSubmit();
                  }}
                >
                  <form.Field
                    name="step1.url"
                    children={(field) => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field>
                          <FieldLabel htmlFor={field.name}>URL to search for feeds</FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete="off"
                          />
                        </Field>
                      );
                    }}
                  />
                  {discoverFeeds.isPending ? (
                    <Button type="submit" variant="secondary" isDisabled>
                      <Spinner data-icon="inline-start" />
                      Search for feeds
                    </Button>
                  ) : (
                    <Button type="submit" variant="secondary">
                      {' '}
                      Search for feeds{' '}
                    </Button>
                  )}
                </form>
              </>
            )}
          />
        ) : null}
        {step === 1 ? (
          <form.FormGroup
            name="step2"
            children={(_group) => (
              // Then, use `form.handleSubmit()` to submit the entire form
              <>
                <DialogHeader>
                  <DialogTitle>Create feed</DialogTitle>
                  <DialogDescription>Create a new feed</DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    form.handleSubmit();
                  }}
                >
                  <form.Field
                    name="step2.url"
                    children={(field) => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field>
                          <FieldLabel htmlFor={field.name}>Feed URL</FieldLabel>
                          <NativeSelect
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                          >
                            {discovered.map((d) => (
                              <NativeSelectOption key={d.url} value={d.url}>
                                {d.title ?? d.url}
                              </NativeSelectOption>
                            ))}
                          </NativeSelect>
                        </Field>
                      );
                    }}
                  ></form.Field>
                  <form.Field
                    name="step2.folderName"
                    children={(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Folder name (optional)</FieldLabel>
                        <Combobox
                          allowsEmptyCollection
                          allowsCustomValue
                          inputValue={field.state.value}
                          onInputChange={(value) => field.handleChange(value)}
                          selectedKey={
                            folders.data?.find((folder) => folder.name === field.state.value)?.id ??
                            null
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
                          />
                          <ComboboxContent>
                            <ComboboxList
                              renderEmptyState={() => (
                                <ComboboxEmpty>No items found.</ComboboxEmpty>
                              )}
                            >
                              {folders.data?.map((item) => (
                                <ComboboxItem key={item.id} id={item.id}>
                                  {item.name}
                                </ComboboxItem>
                              ))}
                            </ComboboxList>
                          </ComboboxContent>
                        </Combobox>
                      </Field>
                    )}
                  ></form.Field>
                  {createFeed.isPending ? (
                    <Button type="submit" variant="secondary" isDisabled>
                      <Spinner data-icon="inline-start" />
                      Subscribe to feed
                    </Button>
                  ) : (
                    <Button type="submit" variant="secondary">
                      Subscribe to feed
                    </Button>
                  )}
                </form>
              </>
            )}
          />
        ) : null}
      </Dialog>
    </DialogTrigger>
  );
}
