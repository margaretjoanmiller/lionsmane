import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { RouterProvider as AriaRouterProvider } from 'react-aria-components';
import ReactDOM from 'react-dom/client';

import { authClient } from '#/lib/auth-client';

import { getRouter } from './router';

const queryClient = new QueryClient();
const router = getRouter();

authClient.getSession().then(({ data: session }) => {
  router.update({ context: { queryClient, auth: session } });
});

const rootElement = document.getElementById('app')!;

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    // Lets every React Aria link (NavigationTreeItem, Breadcrumbs, …) navigate through the
    // router instead of performing a full document load.
    <AriaRouterProvider navigate={(href) => router.navigate({ href })}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </AriaRouterProvider>,
  );
}
