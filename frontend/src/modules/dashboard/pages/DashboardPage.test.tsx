import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import AppShell from '@/components/layout/AppShell';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';
import { type NotificationItem } from '@/modules/notification/types/notification';
import { ApiFailure, mockApi, type ApiRoutes } from '@/test/apiMock';
import { renderPage } from '@/test/renderPage';

function notification(overrides: Partial<NotificationItem>): NotificationItem {
  return {
    actorFullName: 'Iago Rey',
    annotationStepIndex: null,
    createdAt: '2026-01-01T10:00:00Z',
    datasetItemId: null,
    datasetItemIndex: null,
    datasetItemName: null,
    id: 1,
    invitationId: null,
    projectId: 1,
    projectName: 'Local press',
    read: false,
    researchGroupId: 7,
    researchGroupName: 'Corpus linguistics',
    type: 'ANNOTATION_WARNING_MARKED',
    ...overrides,
  };
}

const PROJECT = {
  completionPercentage: 46,
  description: null,
  id: 1,
  name: 'Local press',
  participantRole: 'CREATOR',
  pendingAnnotations: 5,
  researchGroupName: 'Corpus linguistics',
  updatedAt: '2026-01-01T10:00:00Z',
};

function openPage(routes: ApiRoutes = {}) {
  const server = mockApi({
    'GET /auth/profile': { email: 'noa@example.com', firstName: 'Noa', lastName: 'Castro' },
    'GET /dashboard/annotation-trends': {
      data: [{ isoDate: '2026-01-01', values: { g7: 3 } }],
      series: [{ color: '#5546F0', dataKey: 'g7', name: 'Corpus linguistics' }],
    },
    'GET /dashboard/metrics': {
      activeProjects: 4,
      activeResearchGroups: 3,
      alertsSinceYesterday: 1,
      annotationsToday: 31,
      annotationsYesterday: 23,
      openAlerts: 2,
      pendingAnnotations: 246,
      pendingProjects: 4,
    },
    'GET /dashboard/projects': {
      advancedProjects: [],
      recentProjects: [PROJECT],
    },
    'GET /notifications': {
      notifications: [
        notification({}),
        notification({ id: 2, read: true, type: 'RESEARCH_GROUP_INVITATION_ACCEPTED' }),
        notification({ id: 3, read: true, type: 'PROJECT_ANNOTATION_COMPLETED' }),
        notification({ id: 4, read: true, type: 'PROJECT_ARCHIVED' }),
      ],
      unreadCount: 1,
    },
    'POST /notifications/1/read': notification({ read: true }),
    'POST /notifications/read-all': null,
    ...routes,
  });
  const page = renderPage(<DashboardPage />, { layout: <AppShell />, path: '/home', url: '/home' });

  return { ...page, ...server };
}

describe('DashboardPage inside the app shell', () => {
  beforeEach(() => {
    useAppShellStore.setState({ isMobileNavigationHidden: false, isSidebarCollapsed: false });
  });

  it('switches between recent and most advanced projects', async () => {
    const { pathname, user } = openPage();
    expect(await screen.findByRole('link', { name: /Local press.*46 %/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Most advanced' }));
    expect(screen.getByText('No projects with progress yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recent' }));
    await user.click(screen.getByRole('link', { name: /Local press.*46 %/ }));

    expect(pathname()).toBe('/home/projects/1');
  });

  it('names the groups of the chart', async () => {
    openPage();

    const names = await screen.findAllByRole('listitem');
    expect(names.some((item) => item.textContent === 'Corpus linguistics')).toBe(true);
  });

  it('shows an error when the projects cannot be loaded', async () => {
    openPage({ 'GET /dashboard/projects': new ApiFailure(500, 'Unexpected error, ID 1') });

    expect(await screen.findByText('We could not load dashboard projects.')).toBeInTheDocument();
  });

  it('shows an error in the dashboard and in the menu when notifications cannot be loaded', async () => {
    const { user } = openPage({
      'GET /notifications': new ApiFailure(500, 'Unexpected error, ID 1'),
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Notifications could not be loaded.',
    );
    await user.click(screen.getByRole('button', { name: 'Open notifications menu' }));

    expect(within(await screen.findByRole('dialog')).getByRole('alert')).toHaveTextContent(
      'Notifications could not be loaded.',
    );
  });

  it('marks notifications as read from the menu', async () => {
    const { sentTo, user } = openPage();

    await user.click(await screen.findByRole('button', { name: 'Notifications, 1 unread' }));
    const menu = await screen.findByRole('dialog');
    await user.click(within(menu).getByRole('button', { name: /Annotation warning/ }));
    await waitFor(() => expect(sentTo('POST /notifications/1/read')).toHaveLength(1));
    await user.click(within(menu).getByRole('button', { name: 'Read all' }));

    await waitFor(() => expect(sentTo('POST /notifications/read-all')).toHaveLength(1));
  });

  it('marks all the notifications as read from the dashboard', async () => {
    const { sentTo, user } = openPage();

    await user.click(await screen.findByRole('button', { name: 'Read all' }));

    await waitFor(() => expect(sentTo('POST /notifications/read-all')).toHaveLength(1));
  });

  it('does not offer to read all when everything is read', async () => {
    openPage({
      'GET /notifications': { notifications: [notification({ read: true })], unreadCount: 0 },
    });

    expect(await screen.findByText('Annotation warning')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Read all' })).not.toBeInTheDocument();
  });

  it('marks the current page in the side menu and in the mobile bar', async () => {
    openPage();

    const links = await screen.findAllByRole('link', { name: 'Dashboard' });
    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link).toHaveAttribute('aria-current', 'page'));
  });

  it('folds the side menu, keeping the names for screen readers', async () => {
    const { user } = openPage();

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getAllByRole('link', { name: 'Dashboard' })[0]).toHaveAttribute(
      'title',
      'Dashboard',
    );
  });

  it('unfolds the side menu again with the same button', async () => {
    useAppShellStore.setState({ isSidebarCollapsed: true });
    const { user } = openPage();
    const button = screen.getByRole('button', { name: 'Expand sidebar' });

    button.focus();
    await user.keyboard('{Enter}');

    expect(useAppShellStore.getState().isSidebarCollapsed).toBe(false);
    expect(button).toHaveAccessibleName('Collapse sidebar');
    expect(button).toHaveFocus();
  });
});
