import { useForm } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import AddOutlineIcon from '~icons/basil/add-outline';
import { $api } from '../lib/api';
import { Button } from './ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from './ui/combobox';
import { Dialog, DialogTrigger } from './ui/dialog';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import { NativeSelect, NativeSelectOption } from './ui/native-select';
import { SidebarMenuButton } from './ui/sidebar';

const discoverSchema = z.object({
  url: z.url(),
});

const subscriptionSchema = z.object({
  url: z.url(),
  folderName: z.string(),
});
export function AddFeed() {
  const [step, setStep] = useState(0);
  const [discovered, setDiscovered] = useState<
    Array<{ format: string; title: string | null; url: string }>
  >([]);

  const [isOpen, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const discoverFeeds = $api.useMutation('post', '/feeds/discover');
  const createFeed = $api.useMutation('post', '/feeds', {
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({
        queryKey: ['get', '/feeds'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['get', '/folders'],
      });
    },
  });

  const folders = $api.useQuery('get', '/folders');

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
    <DialogTrigger isOpen={isOpen}>
      <SidebarMenuButton variant="outline" onClick={() => setOpen(true)}>
        Add feed <AddOutlineIcon />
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
              <Card className="w-full sm:max-w-md">
                <CardHeader>
                  <CardTitle>Discover feeds</CardTitle>
                  <CardDescription>
                    Discover new feeds from a URL
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      group.handleSubmit();
                    }}
                  >
                    <form.Field
                      name="step1.url"
                      children={(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid;
                        return (
                          <Field>
                            <FieldLabel htmlFor={field.name}>
                              URL to search for feeds
                            </FieldLabel>
                            <Input
                              id={field.name}
                              name={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              autoComplete="off"
                            />
                          </Field>
                        );
                      }}
                    />
                    <Button type="submit"> Search for feeds </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          />
        ) : null}
        {step === 1 ? (
          <form.FormGroup
            name="step2"
            children={(group) => (
              // Then, use `form.handleSubmit()` to submit the entire form
              <Card className="w-full sm:max-w-md">
                <CardHeader>
                  <CardTitle>Create feed</CardTitle>
                  <CardDescription>Create a new feed</CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      form.handleSubmit();
                    }}
                  >
                    <form.Field
                      name="step2.url"
                      children={(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid;
                        return (
                          <Field>
                            <FieldLabel htmlFor={field.name}>
                              Feed URL
                            </FieldLabel>
                            <NativeSelect
                              id={field.name}
                              name={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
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
                          <FieldLabel htmlFor={field.name}>
                            Folder name (optional)
                          </FieldLabel>
                          <Combobox
                            allowsEmptyCollection
                            allowsCustomValue
                            inputValue={field.state.value}
                            onInputChange={(value) => field.handleChange(value)}
                            selectedKey={
                              folders.data?.find(
                                (folder) => folder.name === field.state.value,
                              )?.id ?? null
                            }
                            onSelectionChange={(key) => {
                              const folder = folders.data?.find(
                                (folder) => folder.id === key,
                              );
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
                    <Button type="submit">Subscribe to feed</Button>
                  </form>
                </CardContent>
              </Card>
            )}
          />
        ) : null}
      </Dialog>
    </DialogTrigger>
  );
}
