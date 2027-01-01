import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectCreatePage from '@/modules/project/setup/pages/ProjectCreatePage';
import { ApiFailure, mockApi, type ApiRoutes } from '@/test/apiMock';
import { renderPage } from '@/test/renderPage';

const { finalizeProjectWizard } = vi.hoisted(() => ({ finalizeProjectWizard: vi.fn() }));

// The upload of the files has its own tests.
vi.mock('@/modules/project/setup/hooks/useFinalizeProjectWizard', () => ({
  useFinalizeProjectWizard: () => ({ finalizeProjectWizard, isFinalizingProject: false }),
}));

const GROUP = {
  createdAt: '2026-01-01T10:00:00Z',
  description: null,
  id: 7,
  memberCount: 2,
  name: 'Corpus linguistics',
  role: 'OWNER',
};
const MEMBERS = [
  { email: 'noa@example.com', firstName: 'Noa', lastName: 'Castro', userId: 1 },
  { email: 'iago@example.com', firstName: 'Iago', lastName: 'Rey', userId: 2 },
];

function openPage({
  groups = [GROUP],
  query = '',
  routes = {},
}: { groups?: (typeof GROUP)[]; query?: string; routes?: ApiRoutes } = {}) {
  mockApi({
    'GET /research-groups': groups,
    'GET /research-groups/7/projects/assignment-context': {
      currentUserId: 1,
      defaultAssignments: [{ iaaGroup: 'GROUP_A', userId: 1 }],
      members: MEMBERS,
      researchGroupId: 7,
    },
    ...routes,
  });

  return renderPage(<ProjectCreatePage />, {
    path: '/home/projects/create',
    url: `/home/projects/create${query}`,
  });
}

type User = ReturnType<typeof openPage>['user'];

const nextButton = () => screen.getByRole('button', { name: 'Next' });
const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

async function completeProjectAndData(user: User, file: File) {
  await user.type(await screen.findByRole('textbox', { name: /^Name/ }), 'Local press');
  await waitFor(() => expect(nextButton()).toBeEnabled());
  await user.click(nextButton());
  await user.upload(fileInput(), file);
  expect(await screen.findByText(file.name)).toBeInTheDocument();
}

describe('ProjectCreatePage', () => {
  beforeEach(() => {
    finalizeProjectWizard.mockReset().mockResolvedValue({ ok: true, projectId: 33 });
  });

  it('creates a project from a CSV, keeping what was filled in when going back', async () => {
    const { pathname, user } = openPage();
    await completeProjectAndData(
      user,
      new File(['text,topic\nHello,news'], 'news.csv', { type: 'text/csv' }),
    );

    expect(await screen.findByRole('combobox', { name: /Column to annotate/ })).toBeInTheDocument();
    await waitFor(() => expect(nextButton()).toBeEnabled());
    await user.click(nextButton());

    const labelInput = screen.getByRole('textbox', { name: 'Labels' });
    await user.type(labelInput, 'Good{Enter}');
    expect(screen.getByText('Classification needs at least 2 labels.')).toBeInTheDocument();
    expect(nextButton()).toBeDisabled();
    await user.type(labelInput, 'Bad{Enter}');
    await user.click(nextButton());

    await user.type(screen.getByRole('textbox', { name: 'Annotation guideline' }), 'Read it all');
    await user.click(screen.getByRole('button', { name: 'Task' }));
    expect(screen.getAllByRole('textbox', { name: 'Label name' })).toHaveLength(2);
    await user.click(nextButton());
    expect(screen.getByRole('textbox', { name: 'Annotation guideline' })).toHaveValue(
      'Read it all',
    );
    await user.click(nextButton());

    await user.click(await screen.findByRole('button', { name: 'Iago Rey: No group' }));
    expect(screen.getByRole('button', { name: 'Iago Rey: Group A' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create project' }));

    await waitFor(() => expect(pathname()).toBe('/home/projects/33'));
    expect(finalizeProjectWizard).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        groupId: 7,
        participantAssignments: expect.arrayContaining([
          { iaaGroup: 'GROUP_A', userId: 1 },
          { iaaGroup: 'GROUP_A', userId: 2 },
        ]),
        projectInfo: expect.objectContaining({ name: 'Local press' }),
        setupPayload: expect.objectContaining({
          annotationTargetColumn: 'text',
          guidelineText: 'Read it all',
          labels: [
            { color: null, name: 'Good' },
            { color: null, name: 'Bad' },
          ],
          projectType: 'TEXT_CLASSIFICATION_SIMPLE',
        }),
      }),
    );
  });

  it('keeps the team when going back to a previous step', async () => {
    const { user } = openPage();
    await completeProjectAndData(user, new File(['x'], 'news.txt', { type: 'text/plain' }));
    await user.click(nextButton());
    await user.type(screen.getByRole('textbox', { name: 'Labels' }), 'Good{Enter}Bad{Enter}');
    await user.click(nextButton());
    await user.type(screen.getByRole('textbox', { name: 'Annotation guideline' }), 'Read it all');
    await user.click(nextButton());
    await user.click(await screen.findByRole('button', { name: 'Iago Rey: No group' }));

    // All the way back to the task: continuing from there builds the setup again.
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.click(nextButton());
    await user.click(nextButton());
    await user.click(nextButton());

    expect(await screen.findByRole('button', { name: 'Iago Rey: Group A' })).toBeInTheDocument();
  });

  it('does not offer entities for images', async () => {
    const { user } = openPage();
    await completeProjectAndData(user, new File(['x'], 'photo.png', { type: 'image/png' }));
    await user.click(nextButton());

    expect(screen.getByRole('button', { name: /Entity extraction/ })).toBeDisabled();
    expect(screen.getByText('Only with CSV, JSON or TXT')).toBeInTheDocument();
  });

  it('removes a file and asks for another one', async () => {
    const { user } = openPage();
    await completeProjectAndData(user, new File(['x'], 'news.txt', { type: 'text/plain' }));

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByText('news.txt')).not.toBeInTheDocument();
    expect(nextButton()).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveValue('Local press');
  });

  it('keeps the group fixed when it is opened from a group', async () => {
    openPage({ query: '?groupId=7' });

    expect(await screen.findByRole('combobox', { name: /Research group/ })).toBeDisabled();
  });

  it('does not blame the permissions when the groups cannot be loaded', async () => {
    openPage({ routes: { 'GET /research-groups': new ApiFailure(500) } });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load research groups.');
    expect(screen.queryByText(/owner or admin permissions/)).not.toBeInTheDocument();
  });

  it('shows an error in the team step when its researchers cannot be loaded', async () => {
    const { user } = openPage({
      routes: { 'GET /research-groups/7/projects/assignment-context': new ApiFailure(500) },
    });
    await completeProjectAndData(user, new File(['x'], 'news.txt', { type: 'text/plain' }));
    await user.click(nextButton());
    await user.type(screen.getByRole('textbox', { name: 'Labels' }), 'Good{Enter}Bad{Enter}');
    await user.click(nextButton());
    await user.type(screen.getByRole('textbox', { name: 'Annotation guideline' }), 'Read it all');
    await user.click(nextButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load assignable investigators.',
    );
    expect(screen.getByRole('button', { name: 'Create project' })).toBeDisabled();
  });

  it('explains that a group is needed', async () => {
    openPage({ groups: [{ ...GROUP, role: 'ANNOTATOR' }] });

    expect(
      await screen.findByText(/You do not have owner or admin permissions/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });
});
