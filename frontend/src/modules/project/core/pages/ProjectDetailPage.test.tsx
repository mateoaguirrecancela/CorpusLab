import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ProjectDetailPage from '@/modules/project/core/pages/ProjectDetailPage';
import { type ProjectMetric } from '@/modules/project/shared/types/project';
import { ApiFailure, ApiFile, mockApi, type ApiRoutes } from '@/test/apiMock';
import { projectDetail } from '@/test/projectFixtures';
import { renderPage } from '@/test/renderPage';

function metric(overrides: Partial<ProjectMetric>): ProjectMetric {
  return {
    annotatorCount: 2,
    calculable: true,
    details: {},
    itemCount: 48,
    message: null,
    metricType: 'KRIPPENDORFFS_ALPHA',
    pairCount: 1,
    projectType: 'NER',
    status: 'CALCULABLE',
    value: 0.71,
    ...overrides,
  };
}

function openPage(routes: ApiRoutes = {}) {
  const server = mockApi({
    'GET /projects/1': projectDetail(),
    'GET /projects/1/metrics': { metrics: [], projectId: 1 },
    'GET /research-groups/7/projects/assignment-context': {
      currentUserId: 1,
      defaultAssignments: [],
      members: projectDetail().participants,
      researchGroupId: 7,
    },
    ...routes,
  });
  const page = renderPage(<ProjectDetailPage />, {
    path: '/home/projects/:projectId',
    url: '/home/projects/1',
  });

  return { ...page, ...server };
}

const heading = (name: string) => screen.findByRole('heading', { name });

describe('ProjectDetailPage', () => {
  it('shows an error and the way back when the project cannot be loaded', async () => {
    openPage({ 'GET /projects/1': new ApiFailure(403, 'You cannot open this project') });

    expect(await screen.findByRole('alert')).toHaveTextContent('You cannot open this project');
    expect(screen.getByRole('button', { name: 'Go back' })).toBeInTheDocument();
  });

  it('shows the project when only its metrics fail', async () => {
    openPage({ 'GET /projects/1/metrics': new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent('Metrics could not be loaded.');
    expect(await heading('Local press')).toBeInTheDocument();
  });

  it('shows the project, its team, guideline, files and labels', async () => {
    openPage();

    expect(await heading('Local press')).toBeInTheDocument();
    expect(screen.getByText('Corpus linguistics')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Annotate' })).toHaveAttribute(
      'href',
      '/home/projects/1/annotate',
    );
    expect(screen.getByText('Mark every mention.')).toBeInTheDocument();
    expect(screen.getByText('news.txt')).toBeInTheDocument();
    expect(screen.getByText('Person')).toBeInTheDocument();
    // Only the annotations of the participants can be reviewed.
    expect(screen.getByRole('link', { name: /Iago Rey/ })).toHaveAttribute(
      'href',
      '/home/projects/1/annotate?participantUserId=2',
    );
    expect(screen.queryByRole('link', { name: /Noa Castro/ })).not.toBeInTheDocument();
  });

  it('shows the metrics and why one cannot be calculated', async () => {
    openPage({
      'GET /projects/1/metrics': {
        metrics: [
          metric({}),
          metric({
            calculable: false,
            metricType: 'XRR',
            status: 'INSUFFICIENT_ANNOTATORS',
            value: null,
          }),
        ],
        projectId: 1,
      },
    });

    expect(await screen.findByText('0.710')).toBeInTheDocument();
    expect(screen.getByText('48 items, 2 annotators')).toBeInTheDocument();
    expect(screen.getByText('N/A')).toBeInTheDocument();
    expect(screen.getByText('Missing second group.')).toBeInTheDocument();
  });

  it('hides the management actions from who cannot use them', async () => {
    openPage({
      'GET /projects/1': projectDetail({
        archived: true,
        canManageProject: false,
        datasetItems: [],
        guidelineText: null,
        participants: [],
        projectType: 'SEQ2SEQ',
      }),
    });

    expect(await heading('Local press')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Project actions' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Annotate' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Labels' })).not.toBeInTheDocument();
    expect(screen.getByText('This project has no guideline.')).toBeInTheDocument();
    expect(screen.getByText('This project has no dataset files.')).toBeInTheDocument();
    expect(
      screen.getByText('There are no participants assigned to this project.'),
    ).toBeInTheDocument();
  });

  it('downloads the dataset and the guideline PDF', async () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:file');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue(undefined);
    const { user } = openPage({
      'GET /projects/1': projectDetail({
        guidelinePdfAvailable: true,
        guidelinePdfSizeBytes: 4096,
        guidelineText: null,
      }),
      'GET /projects/1/dataset-items/10/content': new ApiFile('Hello', 'text/plain'),
      'GET /projects/1/guideline-pdf': new ApiFile('%PDF', 'application/pdf'),
    });
    expect(await screen.findByText('Annotation guideline')).toBeInTheDocument();
    const [downloadDataset, downloadGuideline] = screen.getAllByRole('button', {
      name: 'Download',
    });

    await user.click(downloadDataset);
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledTimes(1));
    await user.click(downloadGuideline);
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledTimes(2));
  });

  it('edits the name of the project', async () => {
    const { sentTo, user } = openPage({
      'PUT /research-groups/7/projects/1': projectDetail({ name: 'Regional press' }),
    });
    await user.click(await screen.findByRole('button', { name: 'Project actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Edit project' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit project' });
    const name = within(dialog).getByRole('textbox', { name: /^Name/ });
    expect(name).toHaveValue('Local press');

    await user.clear(name);
    await user.type(name, 'Regional press');
    const save = within(dialog).getByRole('button', { name: 'Save changes' });
    await waitFor(() => expect(save).toBeEnabled());
    await user.click(save);

    await waitFor(() => expect(sentTo('PUT /research-groups/7/projects/1')).toHaveLength(1));
    expect(sentTo('PUT /research-groups/7/projects/1')[0]).toMatchObject({
      name: 'Regional press',
    });
  });

  it('archives the project', async () => {
    const { sentTo, user } = openPage({
      'PUT /projects/1/archive': projectDetail({ archived: true }),
    });

    await user.click(await screen.findByRole('button', { name: 'Project actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Archive' }));

    await waitFor(() => expect(sentTo('PUT /projects/1/archive')).toHaveLength(1));
  });

  it('deletes the project after confirming and goes to its group', async () => {
    const { pathname, sentTo, user } = openPage({ 'DELETE /research-groups/7/projects/1': null });

    await user.click(await screen.findByRole('button', { name: 'Project actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete project' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete project' });
    expect(sentTo('DELETE /research-groups/7/projects/1')).toHaveLength(0);
    await user.click(within(dialog).getByRole('button', { name: 'Delete project' }));

    await waitFor(() => expect(pathname()).toBe('/home/research-groups/7'));
    expect(sentTo('DELETE /research-groups/7/projects/1')).toHaveLength(1);
  });
});
