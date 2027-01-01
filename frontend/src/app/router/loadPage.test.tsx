import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { loadPage } from '@/app/router/loadPage';
import '@/app/config/i18n';

type ImportPage = Parameters<typeof loadPage>[0];

function openPage(importPage: ImportPage) {
  const router = createMemoryRouter([
    { path: '/', HydrateFallback: () => null, lazy: () => loadPage(importPage) },
  ]);
  render(<RouterProvider router={router} />);
}

describe('loadPage', () => {
  it('shows the page when its code arrives', async () => {
    openPage(() => Promise.resolve({ default: () => <h1>Projects</h1> }));

    expect(await screen.findByRole('heading', { name: 'Projects' })).toBeInTheDocument();
  });

  it('explains what to do when the code of the page cannot be downloaded', async () => {
    openPage(() => Promise.reject(new TypeError('Failed to fetch')));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The page could not be opened. Reload it.',
    );
  });
});
