import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorPage } from '@/app/router/ErrorPage';
import NotFoundPage from '@/app/router/NotFoundPage';
import '@/app/config/i18n';

function BrokenPage(): never {
  throw new Error('broken');
}

function openPage(url: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/home',
        element: (
          <>
            <nav>Menu</nav>
            <Outlet />
          </>
        ),
        children: [
          {
            errorElement: <ErrorPage embedded />,
            children: [
              { index: true, element: <h1>Dashboard</h1> },
              { path: 'broken', element: <BrokenPage /> },
              { path: '*', element: <NotFoundPage embedded /> },
            ],
          },
        ],
      },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
}

describe('pages that cannot be shown', () => {
  beforeEach(() => {
    // React and the router write there the error of the broken page.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the menu when a page fails, and lets the user leave it', async () => {
    openPage('/home/broken');

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Menu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('says that the page does not exist', () => {
    openPage('/home/proyects');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/home');
  });
});
