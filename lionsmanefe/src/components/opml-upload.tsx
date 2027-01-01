import { useMutation } from '@tanstack/react-query';

import { feedsControllerUploadOpmlMutation } from '#/client/@tanstack/react-query.gen.ts';

import { Button } from './ui/button';
import { Field, FieldDescription, FieldLabel } from './ui/field';
import { Input } from './ui/input';

export function OpmlUpload() {
  const { mutate } = useMutation({
    ...feedsControllerUploadOpmlMutation(),
  });

  return (
    <form
      className="my-4 w-2/3 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const file = new FormData(e.currentTarget).get('file');
        if (!(file instanceof File) || file.size === 0) return;
        mutate({ body: { file } });
      }}
    >
      <Field>
        <FieldLabel htmlFor="opml">OPML file</FieldLabel>
        <Input id="opml" name="file" type="file" accept=".opml,.xml" required />
        <FieldDescription>Select an OPML file to import.</FieldDescription>
      </Field>
      <Button type="submit">Submit</Button>
    </form>
  );
}
