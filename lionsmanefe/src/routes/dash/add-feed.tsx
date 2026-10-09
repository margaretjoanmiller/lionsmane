import { createFileRoute } from '@tanstack/react-router';
import { AddFeed } from '#/components/add-feed.tsx';

export const Route = createFileRoute('/dash/add-feed')({
  component: AddFeedPage,
});

function AddFeedPage() {
  return (
    <div className="flex min-h-svh w-full justify-center">
      <div className="w-full max-w-sm">
        <AddFeed />
      </div>
    </div>
  );
}
