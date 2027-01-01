import { type ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configure, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { vi } from 'vitest';
import '@/app/config/i18n';

// Whole pages take longer than single components, above all on a busy machine.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 30_000 });

type RenderPageOptions = Readonly<{
  /** Page around the tested one, such as the app shell. */
  layout?: ReactElement;
  /** Other pages that the test goes through. */
  otherPages?: { element: ReactElement; path: string }[];
  path: string;
  url: string;
}>;

/** Renders a page with its route, real texts and an empty cache. */
export function renderPage(
  page: ReactElement,
  { layout, otherPages = [], path, url }: RenderPageOptions,
) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
  // Only used for the live notifications, which are optional.
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [
      { children: [{ element: page, path }, ...otherPages], element: layout },
      { element: <p>Another page</p>, path: '*' },
    ],
    { initialEntries: [url] },
  );
  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return {
    pathname: () => router.state.location.pathname,
    search: () => router.state.location.search,
    user,
  };
}
