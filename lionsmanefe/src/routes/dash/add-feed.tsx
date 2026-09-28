import { createFileRoute } from '@tanstack/react-router';
import { AddFeed } from '#/components/add-feed.tsx';

export const Route = createFileRoute('/dash/add-feed')({
  component: AddFeedPage,
});

function AddFeedPage() {
  return <AddFeed />;
}
