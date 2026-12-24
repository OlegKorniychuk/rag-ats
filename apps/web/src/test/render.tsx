import type { AuthUserResponse } from '@rag-ats/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { type SessionStatus, useSessionStore } from '../auth/sessionStore';
import { routes } from '../router';
import { LocalizedThemeProvider } from '../i18n/LocalizedThemeProvider';

interface RenderAppOptions {
  route?: string;
  session?: { status: SessionStatus; user: AuthUserResponse | null };
}

export function renderApp({ route = '/', session }: RenderAppOptions = {}) {
  useSessionStore.setState(session ?? { status: 'anonymous', user: null });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(routes, { initialEntries: [route] });

  const result = render(
    <LocalizedThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </LocalizedThemeProvider>,
  );

  return { ...result, router };
}
