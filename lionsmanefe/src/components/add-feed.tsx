import { useForm } from '@tanstack/react-form';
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
import { Button } from './ui/button';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const discoverSchema = z.object({
  url: z.url(),
});
export function AddFeed() {
  const [step, setStep] = useState(0);

  const form = useForm({
    defaultValues: {
      step1: {
        url: '',
      },
      step2: {
        url: '',
        folderName: null,
      },
    },
  });

  return (
    <>
      {step === 0 ? (
        <form.FormGroup
          name="step1"
          onGroupSubmit={() => {
            setStep(step + 1);
          }}
          validators={{ onChange: discoverSchema }}
          children={(group) => (
            // Use `group.handleSubmit()` to submit the sub-form, but not the parent form
            <Card className="w-full sm:max-w-md">
              <CardHeader>
                <CardTitle>Discover feeds</CardTitle>
                <CardDescription>Discover new feeds from a URL</CardDescription>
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
                        field.state.meta.isTouched && !field.state.meta.isValid;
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
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete="off"
                          />
                          <Button type="submit"> Search for feeds </Button>
                        </Field>
                      );
                    }}
                  />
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
                <CardTitle>Discover feeds</CardTitle>
                <CardDescription>Discover new feeds from a URL</CardDescription>
              </CardHeader>
              <CardContent>
                <form>
                  <form.Field
                    name="step2.url"
                    children={(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field>
                          <FieldLabel htmlFor={field.name}>Feed URL</FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete="off"
                          />
                          <Button type="submit"> Search for feeds </Button>
                        </Field>
                      );
                    }}
                  ></form.Field>
                  <form.Field name="step2.description"></form.Field>
                </form>
              </CardContent>
            </Card>
          )}
        />
      ) : null}
    </>
  );
}
