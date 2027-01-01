import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';
import ProjectAnnotationPage from '@/modules/project/annotation/pages/ProjectAnnotationPage';
import ProjectDetailPage from '@/modules/project/core/pages/ProjectDetailPage';
import ProjectsPage from '@/modules/project/core/pages/ProjectsPage';
import ResearchGroupDetailPage from '@/modules/researchgroup/pages/ResearchGroupDetailPage';
import { mockApi } from '@/test/apiMock';
import {
  annotationStep,
  annotationWorkspace,
  projectDetail,
  projectSummary,
} from '@/test/projectFixtures';
import { renderPage } from '@/test/renderPage';

const PROJECT_URL = '/home/projects/1';
const ANNOTATE_URL = `${PROJECT_URL}/annotate`;
const GROUP_URL = '/home/research-groups/7';

const GROUP = {
  activeProjects: 1,
  canCreateProjects: false,
  canManageResearchers: false,
  createdAt: '2026-01-01T10:00:00Z',
  description: null,
  id: 7,
  invitationCode: null,
  members: [],
  name: 'Corpus linguistics',
  totalMembers: 0,
};

function openApp(url: string) {
  mockApi({
    'GET /auth/profile': { email: 'noa@example.com', firstName: 'Noa', lastName: 'Castro' },
    'GET /dashboard/annotation-trends': { data: [], series: [] },
    'GET /dashboard/projects': {
      advancedProjects: [],
      recentProjects: [{ ...projectSummary(), pendingAnnotations: 1, updatedAt: null }],
    },
    'GET /notifications': { notifications: [], unreadCount: 0 },
    'GET /projects/1': projectDetail(),
    'GET /projects/1/annotations/participants/2/steps': annotationWorkspace(),
    'GET /projects/1/annotations/steps': annotationWorkspace(),
    'GET /projects/1/metrics': { metrics: [], projectId: 1 },
    'GET /projects/my': { content: [projectSummary()], last: true, number: 0 },
    'GET /research-groups/7': GROUP,
    'GET /research-groups/7/projects/my': { content: [projectSummary()], last: true, number: 0 },
    'PUT /projects/1/annotations/steps': {
      ...annotationStep(),
      firstPendingStepIndex: 1,
      participantCompletedSteps: 1,
      participantCompletionPercentage: 100,
      participantTotalSteps: 1,
      projectCompletionPercentage: 100,
      projectId: 1,
    },
  });
  const page = renderPage(<ProjectDetailPage />, {
    otherPages: [
      { element: <DashboardPage />, path: '/home' },
      { element: <ProjectsPage />, path: '/home/projects' },
      { element: <ResearchGroupDetailPage />, path: '/home/research-groups/:id' },
      { element: <ProjectAnnotationPage />, path: '/home/projects/:projectId/annotate' },
    ],
    path: '/home/projects/:projectId',
    url,
  });
  const expectPage = (path: string) => waitFor(() => expect(page.pathname()).toBe(path));

  return {
    ...page,
    expectPage,
    goBack: async (path: string) => {
      await page.user.click(await screen.findByRole('button', { name: 'Go back' }));
      await expectPage(path);
    },
    openProject: async () => {
      await page.user.click(await screen.findByRole('link', { name: /Local press/ }));
      await expectPage(PROJECT_URL);
    },
  };
}

describe('going back from a project', () => {
  it.each(['/home', GROUP_URL])('returns to the page that opened it: %s', async (origin) => {
    const { goBack, openProject } = openApp(origin);

    await openProject();

    await goBack(origin);
  });

  it.each(['/home/projects', GROUP_URL])('returns to the archived projects of %s', async (list) => {
    const { goBack, openProject, search, user } = openApp(list);
    await user.click(await screen.findByRole('button', { name: 'Archived' }));
    await waitFor(() => expect(search()).toBe('?archived=true'));

    await openProject();
    await goBack(list);

    expect(search()).toBe('?archived=true');
    expect(await screen.findByRole('button', { name: 'Archived' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('still returns to the project after filtering the projects of its group', async () => {
    const { expectPage, goBack, user } = openApp(PROJECT_URL);
    await user.click(await screen.findByRole('link', { name: 'Corpus linguistics' }));
    await expectPage(GROUP_URL);

    await user.click(await screen.findByRole('button', { name: 'Archived' }));

    await goBack(PROJECT_URL);
  });

  it('goes to the projects when it is opened with its link', async () => {
    const { goBack } = openApp(PROJECT_URL);

    await goBack('/home/projects');
  });

  it('still returns to the group after annotating', async () => {
    const { expectPage, goBack, openProject, user } = openApp(GROUP_URL);
    await openProject();

    await user.click(await screen.findByRole('link', { name: 'Annotate' }));
    await expectPage(ANNOTATE_URL);
    await screen.findByText('1 of 1');
    await goBack(PROJECT_URL);
    await user.click(await screen.findByRole('link', { name: 'Annotate' }));
    await user.click(await screen.findByRole('button', { name: 'Finish annotation' }));
    await screen.findByRole('link', { name: 'Annotate' });

    await goBack(GROUP_URL);
  });

  it('still returns to the group after reviewing a participant', async () => {
    const { expectPage, goBack, openProject, user } = openApp(GROUP_URL);
    await openProject();

    await user.click(await screen.findByRole('link', { name: /Iago Rey/ }));
    await expectPage(ANNOTATE_URL);
    await goBack(PROJECT_URL);
    await screen.findByRole('link', { name: 'Annotate' });

    await goBack(GROUP_URL);
  });

  it('links to the group of the project', async () => {
    const { expectPage, user } = openApp(PROJECT_URL);

    await user.click(await screen.findByRole('link', { name: 'Corpus linguistics' }));

    await expectPage(GROUP_URL);
  });

  it('returns from the group to the project, and from there to where it was opened', async () => {
    const { expectPage, goBack, openProject, user } = openApp('/home');
    await openProject();
    await user.click(await screen.findByRole('link', { name: 'Corpus linguistics' }));
    await expectPage(GROUP_URL);
    await openProject();
    await screen.findByRole('link', { name: 'Annotate' });

    await goBack(GROUP_URL);
    await screen.findByRole('link', { name: /Local press/ });
    await goBack(PROJECT_URL);
    await screen.findByRole('link', { name: 'Annotate' });

    await goBack('/home');
  });

  it('goes to the groups when the group is opened with its link', async () => {
    const { goBack } = openApp(GROUP_URL);

    await goBack('/home/research-groups');
  });
});
