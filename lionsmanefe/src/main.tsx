import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { RouterProvider as AriaRouterProvider } from 'react-aria-components';
import ReactDOM from 'react-dom/client';

import { authClient } from '#/lib/auth-client';
import { client } from './client/client.gen';
import { getRouter } from './router';

const queryClient = new QueryClient();
const router = getRouter();

authClient.getSession().then(({ data: session }) => {
  router.update({ context: { queryClient, auth: session } });
});

client.setConfig({
  baseUrl: import.meta.env.VITE_BASE_URL ?? 'http://0.0.0.0:4000',
  credentials: 'include',
});

const rootElement = document.getElementById('app')!;

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <AriaRouterProvider navigate={(href) => router.navigate({ href })}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </AriaRouterProvider>,
  );
}
