import { createFileRoute } from '@tanstack/react-router';

import { OpmlUpload } from '#/components/opml-upload.tsx';

export const Route = createFileRoute('/dash/settings')({
  component: UserSettings,
});

function UserSettings() {
  return <OpmlUpload />;
}
