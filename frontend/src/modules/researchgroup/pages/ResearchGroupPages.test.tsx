import { screen, waitFor, within } from '@testing-library/react';
import { toast } from 'sonner';
import { describe, expect, it, vi } from 'vitest';
import ResearchGroupDetailPage from '@/modules/researchgroup/pages/ResearchGroupDetailPage';
import ResearchGroupsPage from '@/modules/researchgroup/pages/ResearchGroupsPage';
import { ApiFailure, mockApi, type ApiRoutes } from '@/test/apiMock';
import { projectSummary } from '@/test/projectFixtures';
import { renderPage } from '@/test/renderPage';

const GROUP = {
  createdAt: '2026-01-01T10:00:00Z',
  description: 'Press and administration',
  id: 7,
  memberCount: 2,
  name: 'Corpus linguistics',
  role: 'OWNER',
};
const MEMBERS = [
  {
    activeProjectsCount: 1,
    email: 'noa@example.com',
    firstName: 'Noa',
    lastName: 'Castro',
    role: 'OWNER',
    userId: 1,
  },
  {
    activeProjectsCount: 0,
    email: 'iago@example.com',
    firstName: 'Iago',
    lastName: 'Rey',
    role: 'ADMIN',
    userId: 2,
  },
];
const DETAIL = {
  ...GROUP,
  activeProjects: 1,
  canCreateProjects: true,
  canManageResearchers: true,
  invitationCode: 'K7QF-29XM',
  members: MEMBERS,
  totalMembers: 2,
};
const INVITATION = {
  createdAt: '2026-01-01T10:00:00Z',
  expiresAt: '2027-01-01T10:00:00Z',
  id: 3,
  invitedEmail: 'noa@example.com',
  inviterFullName: 'Sabela Rial',
  researchGroupId: 9,
  researchGroupName: 'Oral history',
  role: 'ANNOTATOR',
  status: 'PENDING',
};

describe('ResearchGroupsPage', () => {
  function openPage(routes: ApiRoutes = {}) {
    const server = mockApi({
      'GET /research-groups': [GROUP],
      'GET /research-groups/my-invitations': [INVITATION],
      ...routes,
    });
    const page = renderPage(<ResearchGroupsPage />, {
      path: '/home/research-groups',
      url: '/home/research-groups',
    });
    return { ...page, ...server };
  }

  it('shows an error when the groups cannot be loaded', async () => {
    openPage({ 'GET /research-groups': new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load research groups.');
  });

  it('opens a group from its row', async () => {
    const { pathname, user } = openPage();

    const row = await screen.findByRole('link', { name: /Corpus linguistics/ });
    expect(row).toHaveTextContent('2 Members');
    await user.click(row);

    expect(pathname()).toBe('/home/research-groups/7');
  });

  it('shows inside the window that the invitations cannot be loaded', async () => {
    const { user } = openPage({ 'GET /research-groups/my-invitations': new ApiFailure(500) });
    await screen.findByRole('link', { name: /Corpus linguistics/ });

    await user.click(screen.getByRole('button', { name: /Invitations/ }));

    const dialog = await screen.findByRole('dialog', { name: 'Invitations' });
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Could not load your invitations.');
  });

  it('accepts and declines invitations', async () => {
    const { sentTo, user } = openPage({
      'POST /research-groups/my-invitations/3/accept': GROUP,
      'POST /research-groups/my-invitations/3/decline': null,
    });
    await user.click(await screen.findByRole('button', { name: /Invitations/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Invitations' });
    expect(within(dialog).getByText('Oral history')).toBeInTheDocument();
    expect(within(dialog).getByText('Sabela Rial')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Decline invitation' }));
    await waitFor(() =>
      expect(sentTo('POST /research-groups/my-invitations/3/decline')).toHaveLength(1),
    );
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Accept invitation' })).toBeEnabled(),
    );
    await user.click(within(dialog).getByRole('button', { name: 'Accept invitation' }));
    await waitFor(() =>
      expect(sentTo('POST /research-groups/my-invitations/3/accept')).toHaveLength(1),
    );
  });

  it('joins a group with a code', async () => {
    const { sentTo, user } = openPage({
      'GET /research-groups/my-invitations': [],
      'POST /research-groups/join-by-code': GROUP,
    });
    await user.click(await screen.findByRole('button', { name: /Invitations/ }));
    expect(await screen.findByText('You have no pending invitations.')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /Join with a code/ }), 'K7QF-29XM');
    const join = screen.getByRole('button', { name: 'Join' });
    await waitFor(() => expect(join).toBeEnabled());
    await user.click(join);

    await waitFor(() =>
      expect(sentTo('POST /research-groups/join-by-code')).toEqual([{ code: 'K7QF-29XM' }]),
    );
  });

  it('creates a group', async () => {
    const { sentTo, user } = openPage({ 'POST /research-groups': GROUP });
    await user.click(await screen.findByRole('button', { name: 'New group' }));

    await user.type(await screen.findByRole('textbox', { name: /^Name/ }), 'Phonetics');
    const create = screen.getByRole('button', { name: 'Create group' });
    await waitFor(() => expect(create).toBeEnabled());
    await user.click(create);

    await waitFor(() => expect(sentTo('POST /research-groups')).toHaveLength(1));
    expect(sentTo('POST /research-groups')[0]).toMatchObject({ name: 'Phonetics' });
  });

  it('confirms that the group was created', async () => {
    const showSuccess = vi.spyOn(toast, 'success');
    const { user } = openPage({ 'POST /research-groups': GROUP });
    await user.click(await screen.findByRole('button', { name: 'New group' }));

    await user.type(await screen.findByRole('textbox', { name: /^Name/ }), 'Phonetics');
    const create = screen.getByRole('button', { name: 'Create group' });
    await waitFor(() => expect(create).toBeEnabled());
    await user.click(create);

    await waitFor(() =>
      expect(showSuccess).toHaveBeenCalledWith('Research group created successfully.'),
    );
    showSuccess.mockRestore();
  });
});

describe('ResearchGroupDetailPage', () => {
  function openPage(
    detail: Partial<typeof DETAIL> = {},
    email = 'noa@example.com',
    routes: ApiRoutes = {},
  ) {
    const server = mockApi({
      'DELETE /research-groups/7': null,
      'GET /auth/profile': { email, firstName: 'Noa', lastName: 'Castro' },
      'GET /research-groups/7': { ...DETAIL, ...detail },
      'GET /research-groups/7/projects/my': { content: [projectSummary()], last: true, number: 0 },
      ...routes,
    });
    const page = renderPage(<ResearchGroupDetailPage />, {
      path: '/home/research-groups/:id',
      url: '/home/research-groups/7',
    });
    return { ...page, ...server };
  }

  it('shows an error and the way back when the group cannot be loaded', async () => {
    openPage({}, undefined, { 'GET /research-groups/7': new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load research group details.',
    );
    expect(screen.getByRole('button', { name: 'Go back' })).toBeInTheDocument();
  });

  it('does not say that there are no projects when they cannot be loaded', async () => {
    openPage({}, undefined, { 'GET /research-groups/7/projects/my': new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load projects.');
    expect(screen.getByRole('heading', { name: 'Corpus linguistics' })).toBeInTheDocument();
  });

  it('shows its projects and researchers', async () => {
    openPage();

    expect(await screen.findByRole('heading', { name: 'Corpus linguistics' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Local press/ })).toBeInTheDocument();
    expect(screen.getByText('iago@example.com')).toBeInTheDocument();
    expect(screen.getByText('1 active project')).toBeInTheDocument();
  });

  it('lets the owner delete the group after confirming', async () => {
    const { pathname, sentTo, user } = openPage();

    await user.click(await screen.findByRole('button', { name: 'Group actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete group' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete research group' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete group' }));

    await waitFor(() => expect(sentTo('DELETE /research-groups/7')).toHaveLength(1));
    await waitFor(() => expect(pathname()).toBe('/home/research-groups'));
  });

  it('lets an administrator edit the group but not delete it', async () => {
    const { user } = openPage({}, 'iago@example.com');

    await user.click(await screen.findByRole('button', { name: 'Group actions' }));

    expect(await screen.findByRole('menuitem', { name: 'Edit group' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Delete group' })).not.toBeInTheDocument();
  });

  it('hides the management actions from annotators', async () => {
    openPage({ canCreateProjects: false, canManageResearchers: false });

    expect(await screen.findByRole('heading', { name: 'Corpus linguistics' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Group actions' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New project' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Researcher actions' })).not.toBeInTheDocument();
  });
});
