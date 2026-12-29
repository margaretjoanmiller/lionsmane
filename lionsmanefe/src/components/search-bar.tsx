import { useNavigate } from '@tanstack/react-router';

import { Button } from './ui/button';
import { ButtonGroup } from './ui/button-group';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';

export function SearchBar({ initialQuery = '' }: { initialQuery?: string }) {
  const navigate = useNavigate();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        const query = String(formData.get('query') ?? '');

        navigate({
          to: '/dash/search',
          search: {
            q: query,
          },
        });
      }}
    >
      <Field>
        <FieldLabel htmlFor="query" className="sr-only">
          Search
        </FieldLabel>
        <ButtonGroup>
          <Input
            key={initialQuery}
            id="query"
            name="query"
            defaultValue={initialQuery}
            placeholder="Type to search..."
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </ButtonGroup>
      </Field>
    </form>
  );
}
