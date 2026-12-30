import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProjectsPage from '@/modules/project/core/pages/ProjectsPage';
import { type ProjectAssignedSummary } from '@/modules/project/shared/types/project';
import { mockApi, type ApiRequest } from '@/test/apiMock';
import { projectSummary } from '@/test/projectFixtures';
import { renderPage } from '@/test/renderPage';

function slice(content: ProjectAssignedSummary[], page = 0, last = true) {
  return {
    content,
    empty: content.length === 0,
    first: page === 0,
    last,
    number: page,
    numberOfElements: content.length,
    size: 6,
  };
}

function openPage(projects: (params: ApiRequest['params']) => unknown) {
  mockApi({ 'GET /projects/my': ({ params }: ApiRequest) => projects(params) });
  return renderPage(<ProjectsPage />, { path: '/home/projects', url: '/home/projects' });
}

describe('ProjectsPage', () => {
  it('opens a project from its row', async () => {
    const { pathname, user } = openPage(() => slice([projectSummary()]));

    const row = await screen.findByRole('button', { name: /Local press/ });
    expect(row).toHaveTextContent('Corpus linguistics');
    expect(row).toHaveTextContent('46 %');
    expect(row).toHaveTextContent('Creator');
    await user.click(row);

    expect(pathname()).toBe('/home/projects/1');
  });

  it('loads more projects', async () => {
    const { user } = openPage(({ page }) =>
      page === 1
        ? slice([projectSummary({ id: 2, name: 'Medical notes' })], 1)
        : slice([projectSummary()], 0, false),
    );

    await user.click(await screen.findByRole('button', { name: 'Load more' }));

    expect(await screen.findByText('Medical notes')).toBeInTheDocument();
    expect(screen.getByText('Local press')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument(),
    );
  });

  it('switches between active and archived projects', async () => {
    const { user } = openPage(({ showArchived }) =>
      slice(showArchived ? [] : [projectSummary({ description: null })]),
    );
    expect(await screen.findByText('Local press')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Archived' }));

    expect(await screen.findByText('You do not have archived projects.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Archived' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
