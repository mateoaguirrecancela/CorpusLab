import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Link, Outlet } from 'react-router';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import { SESSION_AUTH_TOKEN_STORAGE_KEY } from '@/modules/auth/constants/session';
import ProjectAnnotationPage from '@/modules/project/annotation/pages/ProjectAnnotationPage';
import {
  type SaveProjectAnnotationStepPayload,
  type SaveProjectAnnotationStepResponse,
} from '@/modules/project/shared/types/project';
import { ApiFailure, ApiFile, mockApi, type ApiRequest, type ApiRoutes } from '@/test/apiMock';
import { annotationStep, annotationWorkspace, projectDetail } from '@/test/projectFixtures';
import { renderPage } from '@/test/renderPage';

const STEPS = '/projects/1/annotations/steps';
const REVIEW_STEPS = '/projects/1/annotations/participants/2/steps';
const PERSON = { endOffset: 5, label: 'Person', startOffset: 0, text: 'Marta' };
const PLACE = { endOffset: 19, label: 'Place', startOffset: 15, text: 'Vigo' };

function savedStep({ body }: ApiRequest): SaveProjectAnnotationStepResponse {
  const { annotation, datasetItemId, stepIndex } = body as SaveProjectAnnotationStepPayload;

  return {
    annotation,
    datasetItemId,
    firstPendingStepIndex: 2,
    participantCompletedSteps: 1,
    participantCompletionPercentage: 50,
    participantTotalSteps: 2,
    projectCompletionPercentage: 50,
    projectId: 1,
    stepIndex: stepIndex ?? 1,
  };
}

function openPage(routes: ApiRoutes, query = '') {
  const server = mockApi({ 'GET /projects/1': projectDetail(), ...routes });
  const page = renderPage(<ProjectAnnotationPage />, {
    path: '/home/projects/:projectId/annotate',
    url: `/home/projects/1/annotate${query}`,
  });

  return { ...page, ...server };
}

function selectText(text: string) {
  const area = screen.getByLabelText('Text area to annotate entities');
  const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const start = walker.currentNode.textContent?.indexOf(text) ?? -1;
    if (start >= 0) {
      const range = document.createRange();
      range.setStart(walker.currentNode, start);
      range.setEnd(walker.currentNode, start + text.length);
      const selection = globalThis.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      fireEvent.mouseUp(area);
      return;
    }
  }
  throw new Error(`Text not found: ${text}`);
}

const markedTexts = () =>
  [...document.querySelectorAll('mark')].map((mark) => `${mark.title}: ${mark.textContent}`);

describe('ProjectAnnotationPage', () => {
  beforeEach(() => {
    useAppShellStore.setState({ isMobileNavigationHidden: false, isSidebarCollapsed: false });
  });

  describe('entities', () => {
    it('marks the selected text with the chosen label and saves it', async () => {
      const { sentTo, user } = openPage({
        [`GET ${STEPS}`]: annotationWorkspace(),
        [`PUT ${STEPS}`]: savedStep,
      });

      await user.click(await screen.findByRole('button', { name: 'Place' }));
      selectText('Vigo');

      expect(markedTexts()).toEqual(['Place: Vigo']);
      await user.click(screen.getByRole('button', { name: 'Finish annotation' }));
      await waitFor(() => expect(sentTo(`PUT ${STEPS}`)).toHaveLength(1));
      expect(sentTo(`PUT ${STEPS}`)[0]).toMatchObject({
        annotation: { entities: [PLACE] },
        datasetItemId: 10,
        stepIndex: 1,
      });
    });

    it('lists the marked entities and removes one', async () => {
      const { user } = openPage({
        [`GET ${STEPS}`]: annotationWorkspace({
          steps: [annotationStep({ annotation: { entities: [PERSON, PLACE] } })],
        }),
      });

      await user.click(await screen.findByRole('button', { name: 'Notes and entities' }));
      const panel = screen.getByRole('complementary', { name: 'Notes and guideline' });
      expect(within(panel).getByRole('heading', { name: 'Person' })).toBeInTheDocument();
      await user.click(within(panel).getByRole('button', { name: 'Remove Marta, Person' }));

      expect(within(panel).queryByText('Marta')).not.toBeInTheDocument();
      expect(within(panel).getByText('Vigo')).toBeInTheDocument();
      expect(markedTexts()).toEqual(['Place: Vigo']);
    });

    it('says when the project has no labels', async () => {
      openPage({ [`GET ${STEPS}`]: annotationWorkspace({ labels: [] }) });

      expect(
        await screen.findByText('You must define labels before annotating entities.'),
      ).toBeInTheDocument();
    });
  });

  it('saves the label and the note, and moves to the next element', async () => {
    const { sentTo, user } = openPage({
      'GET /projects/1': projectDetail({ projectType: 'TEXT_CLASSIFICATION_SIMPLE' }),
      [`GET ${STEPS}`]: annotationWorkspace({
        projectType: 'TEXT_CLASSIFICATION_SIMPLE',
        steps: [
          annotationStep(),
          annotationStep({ rowValues: { text: 'Second text' }, stepIndex: 2 }),
        ],
      }),
      [`PUT ${STEPS}`]: savedStep,
    });
    expect(await screen.findByText('1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Person' }));
    await user.click(screen.getByRole('button', { name: 'Notes' }));
    await user.type(screen.getByRole('textbox', { name: 'Annotator notes' }), 'Clear');
    await user.click(screen.getByRole('button', { name: 'Close panel' }));
    expect(screen.getByRole('img', { name: 'There is a note' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Second text')).toBeInTheDocument();
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
    expect(sentTo(`PUT ${STEPS}`)[0]).toMatchObject({
      annotation: { label: 'Person', notes: 'Clear' },
    });
  });

  it('goes back to the project after finishing, saying that it was saved', async () => {
    const notify = vi.spyOn(toast, 'success');
    const { pathname, user } = openPage({
      [`GET ${STEPS}`]: annotationWorkspace(),
      [`PUT ${STEPS}`]: savedStep,
    });

    await user.click(await screen.findByRole('button', { name: 'Place' }));
    selectText('Vigo');
    await user.click(screen.getByRole('button', { name: 'Finish annotation' }));

    await waitFor(() => expect(pathname()).toBe('/home/projects/1'));
    expect(notify).toHaveBeenCalledWith('Annotation was saved automatically.');
  });

  it('shows the guideline in the side panel', async () => {
    const { user } = openPage({ [`GET ${STEPS}`]: annotationWorkspace() });

    await user.click(await screen.findByRole('button', { name: 'Guideline' }));

    expect(screen.getByRole('heading', { name: 'Annotation guideline' })).toBeInTheDocument();
    expect(screen.getByText('Mark every mention.')).toBeInTheDocument();
  });

  it('shows the guideline PDF with a link to open it apart', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:guide');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined);
    const { user } = openPage({
      'GET /projects/1': projectDetail({ guidelinePdfAvailable: true, guidelineText: null }),
      'GET /projects/1/guideline-pdf': new ApiFile('%PDF', 'application/pdf'),
      [`GET ${STEPS}`]: annotationWorkspace(),
    });

    await user.click(await screen.findByRole('button', { name: 'Guideline' }));

    expect(await screen.findByRole('link', { name: 'Open in a new tab' })).toHaveAttribute(
      'href',
      'blob:guide',
    );
  });

  it('shows the columns used as labels below the text', async () => {
    openPage({
      [`GET ${STEPS}`]: annotationWorkspace({
        labels: [
          { color: null, name: 'summary_a' },
          { color: null, name: 'summary_b' },
        ],
        projectType: 'TEXT_CLASSIFICATION_SIMPLE',
        steps: [
          annotationStep({
            rowValues: { summary_a: 'Short one', summary_b: 'Long one', text: 'Original' },
          }),
        ],
      }),
    });

    expect(await screen.findByText('Original')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'summary_a' })).toBeInTheDocument();
    expect(screen.getByText('Long one')).toBeInTheDocument();
  });

  it('reads the content of a text file and writes a Seq2Seq answer', async () => {
    const { sentTo, user } = openPage({
      'GET /projects/1/dataset-items/10/content': new ApiFile('Whole document', 'text/plain'),
      [`GET ${STEPS}`]: annotationWorkspace({
        labels: [],
        projectType: 'SEQ2SEQ',
        steps: [
          annotationStep({ rowValues: null, sourceMimeType: 'text/plain', sourceName: 'news.txt' }),
        ],
      }),
      [`PUT ${STEPS}`]: savedStep,
    });

    expect(await screen.findByText('Whole document')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Annotation' }), 'Summary');
    await user.click(screen.getByRole('button', { name: 'Finish annotation' }));

    await waitFor(() => expect(sentTo(`PUT ${STEPS}`)).toHaveLength(1));
    expect(sentTo(`PUT ${STEPS}`)[0]).toMatchObject({ annotation: { text: 'Summary' } });
  });

  it('shows an error when the file cannot be read', async () => {
    openPage({
      'GET /projects/1/dataset-items/10/content': new ApiFailure(500, 'Unexpected error, ID 1'),
      [`GET ${STEPS}`]: annotationWorkspace({
        steps: [
          annotationStep({ rowValues: null, sourceMimeType: 'text/plain', sourceName: 'news.txt' }),
        ],
      }),
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load the document content.',
    );
  });

  it('shows one error and the way back when nothing can be loaded', async () => {
    openPage({
      'GET /projects/1': new ApiFailure(500),
      [`GET ${STEPS}`]: new ApiFailure(500),
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load project detail.');
    expect(screen.getByRole('button', { name: 'Go back' })).toBeInTheDocument();
  });

  it('shows an error when only the annotation steps cannot be loaded', async () => {
    openPage({ [`GET ${STEPS}`]: new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load annotation steps.');
  });

  it('says when there is nothing to annotate', async () => {
    openPage({ [`GET ${STEPS}`]: annotationWorkspace({ steps: [], totalSteps: 0 }) });

    expect(
      await screen.findByText('There are no annotation steps available for this project.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('lets the annotator resolve an alert', async () => {
    const { sentTo, user } = openPage({
      [`GET ${STEPS}`]: annotationWorkspace({
        steps: [
          annotationStep({ annotation: { entities: [PERSON] }, completed: true, warning: true }),
        ],
      }),
      [`PUT ${STEPS}/warning-resolution`]: {
        datasetItemId: 10,
        projectId: 1,
        stepIndex: 1,
        warning: false,
      },
    });

    await user.click(await screen.findByRole('button', { name: 'Resolve alert' }));

    await waitFor(() =>
      expect(sentTo(`PUT ${STEPS}/warning-resolution`)).toEqual([
        { datasetItemId: 10, stepIndex: 1 },
      ]),
    );
  });

  it('opens a review on the notes, without letting anything change except the alert', async () => {
    const { sentTo, user } = openPage(
      {
        [`GET ${REVIEW_STEPS}`]: annotationWorkspace({
          steps: [
            annotationStep({
              annotation: { entities: [PERSON], notes: 'Not sure' },
              completed: true,
            }),
          ],
        }),
        [`PUT ${REVIEW_STEPS}/warning`]: {
          datasetItemId: 10,
          projectId: 1,
          stepIndex: 1,
          warning: true,
        },
      },
      '?participantUserId=2',
    );

    expect(
      await screen.findByRole('heading', { name: 'Annotations by Iago Rey' }),
    ).toBeInTheDocument();
    const notes = await screen.findByRole('textbox', { name: 'Annotator notes' });
    expect(notes).toHaveValue('Not sure');
    expect(notes).toHaveAttribute('readonly');
    expect(screen.getByRole('button', { name: /^Person/ })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Remove Marta, Person' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mark alert' }));

    await waitFor(() => expect(sentTo(`PUT ${REVIEW_STEPS}/warning`)).toHaveLength(1));
  });

  describe('leaving with changes', () => {
    function openWithMenu(routes: ApiRoutes = {}) {
      const server = mockApi({
        'GET /projects/1': projectDetail({ projectType: 'TEXT_CLASSIFICATION_SIMPLE' }),
        [`GET ${STEPS}`]: annotationWorkspace({
          projectType: 'TEXT_CLASSIFICATION_SIMPLE',
          steps: [
            annotationStep(),
            annotationStep({ rowValues: { text: 'Second text' }, stepIndex: 2 }),
          ],
        }),
        [`PUT ${STEPS}`]: savedStep,
        ...routes,
      });
      const page = renderPage(<ProjectAnnotationPage />, {
        layout: (
          <>
            <Link to="/home">Panel</Link>
            <Outlet />
          </>
        ),
        otherPages: [{ element: <p>Dashboard</p>, path: '/home' }],
        path: '/home/projects/:projectId/annotate',
        url: '/home/projects/1/annotate',
      });

      return { ...page, ...server };
    }

    const isTabCloseStopped = () =>
      !globalThis.dispatchEvent(new Event('beforeunload', { cancelable: true }));

    beforeEach(() => {
      localStorage.setItem(SESSION_AUTH_TOKEN_STORAGE_KEY, 'token');
      return () => localStorage.removeItem(SESSION_AUTH_TOKEN_STORAGE_KEY);
    });

    it('saves them before opening the page of a link', async () => {
      const { sentTo, user } = openWithMenu();

      await user.click(await screen.findByRole('button', { name: 'Person' }));
      await user.click(screen.getByRole('link', { name: 'Panel' }));

      expect(await screen.findByText('Dashboard')).toBeInTheDocument();
      expect(sentTo(`PUT ${STEPS}`)).toEqual([
        { annotation: { label: 'Person' }, datasetItemId: 10, stepIndex: 1 },
      ]);
    });

    it('stays on the page with the changes when they cannot be saved', async () => {
      const { pathname, sentTo, user } = openWithMenu({ [`PUT ${STEPS}`]: new ApiFailure(500) });

      await user.click(await screen.findByRole('button', { name: 'Person' }));
      await user.click(screen.getByRole('link', { name: 'Panel' }));

      await waitFor(() => expect(sentTo(`PUT ${STEPS}`)).toHaveLength(1));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled());
      expect(pathname()).toBe('/home/projects/1/annotate');
      expect(screen.getByRole('button', { name: 'Person' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    it('leaves without saving when nothing changed', async () => {
      const { sentTo, user } = openWithMenu();
      await screen.findByText('1 of 2');

      await user.click(screen.getByRole('link', { name: 'Panel' }));

      expect(await screen.findByText('Dashboard')).toBeInTheDocument();
      expect(sentTo(`PUT ${STEPS}`)).toHaveLength(0);
    });

    it('saves only once when the page itself saves before leaving', async () => {
      const { pathname, sentTo, user } = openWithMenu();

      await user.click(await screen.findByRole('button', { name: 'Person' }));
      await user.click(screen.getByRole('button', { name: 'Go back' }));

      await waitFor(() => expect(pathname()).toBe('/home/projects/1'));
      expect(sentTo(`PUT ${STEPS}`)).toHaveLength(1);
    });

    it('saves them before logging out', async () => {
      const { sentTo, user } = openWithMenu();
      await user.click(await screen.findByRole('button', { name: 'Person' }));

      await act(async () => {
        expect(await useAppShellStore.getState().saveBeforeLogout?.()).toBe(true);
      });

      expect(sentTo(`PUT ${STEPS}`)).toHaveLength(1);
      await user.click(screen.getByRole('link', { name: 'Panel' }));
      await screen.findByText('Dashboard');
      expect(useAppShellStore.getState().saveBeforeLogout).toBeNull();
    });

    it('leaves without saving when the session is already closed', async () => {
      const { sentTo, user } = openWithMenu();
      await user.click(await screen.findByRole('button', { name: 'Person' }));

      localStorage.removeItem(SESSION_AUTH_TOKEN_STORAGE_KEY);
      await user.click(screen.getByRole('link', { name: 'Panel' }));

      expect(await screen.findByText('Dashboard')).toBeInTheDocument();
      expect(sentTo(`PUT ${STEPS}`)).toHaveLength(0);
    });

    it('asks before closing the tab only while there are changes', async () => {
      const { user } = openWithMenu();
      await screen.findByText('1 of 2');
      expect(isTabCloseStopped()).toBe(false);

      await user.click(screen.getByRole('button', { name: 'Person' }));
      expect(isTabCloseStopped()).toBe(true);

      await user.click(screen.getByRole('button', { name: 'Next' }));
      await screen.findByText('Second text');
      expect(isTabCloseStopped()).toBe(false);
    });

    it('says that the changes were saved, but not when there were none', async () => {
      const { user } = openWithMenu();
      await screen.findByText('1 of 2');

      await user.click(screen.getByRole('button', { name: 'Next' }));
      await screen.findByText('Second text');
      expect(screen.getByRole('status')).toBeEmptyDOMElement();

      await user.click(screen.getByRole('button', { name: 'Place' }));
      await user.click(screen.getByRole('button', { name: 'Previous' }));
      await screen.findByText('1 of 2');
      expect(screen.getByRole('status')).toHaveTextContent('Saved');
    });
  });

  it('folds the side menu while annotating and leaves it as it was', async () => {
    const { pathname, user } = openPage({
      [`GET ${STEPS}`]: annotationWorkspace(),
      [`PUT ${STEPS}`]: savedStep,
    });
    await screen.findByText('1 of 1');
    expect(useAppShellStore.getState()).toMatchObject({
      isMobileNavigationHidden: true,
      isSidebarCollapsed: true,
    });

    await user.click(screen.getByRole('button', { name: 'Go back' }));

    await waitFor(() => expect(pathname()).toBe('/home/projects/1'));
    expect(useAppShellStore.getState()).toMatchObject({
      isMobileNavigationHidden: false,
      isSidebarCollapsed: false,
    });
  });
});
