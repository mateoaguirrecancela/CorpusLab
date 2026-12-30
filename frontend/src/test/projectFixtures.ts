import {
  type AnnotationStep,
  type ProjectAnnotationWorkspace,
  type ProjectAssignedSummary,
  type ProjectDetail,
} from '@/modules/project/shared/types/project';

export function projectSummary(
  overrides: Partial<ProjectAssignedSummary> = {},
): ProjectAssignedSummary {
  return {
    archived: false,
    completionPercentage: 46,
    createdAt: '2026-01-01T10:00:00Z',
    description: 'News from the local press',
    id: 1,
    name: 'Local press',
    participantRole: 'CREATOR',
    researchGroupId: 7,
    researchGroupName: 'Corpus linguistics',
    ...overrides,
  };
}

export function projectDetail(overrides: Partial<ProjectDetail> = {}): ProjectDetail {
  return {
    ...projectSummary(),
    annotationTargetColumn: null,
    canArchiveProject: true,
    canExportAnnotations: true,
    canManageProject: true,
    datasetItems: [
      {
        createdAt: '2026-01-01T10:00:00Z',
        fileName: 'news.txt',
        id: 10,
        index: 1,
        mimeType: 'text/plain',
        sizeBytes: 2048,
      },
    ],
    datasetItemsCount: 1,
    guidelinePdfAvailable: false,
    guidelinePdfMimeType: null,
    guidelinePdfSizeBytes: 0,
    guidelineText: 'Mark every mention.',
    labels: [
      { color: '#3B82F6', name: 'Person' },
      { color: '#22C55E', name: 'Place' },
    ],
    participants: [
      {
        completionPercentage: 62,
        email: 'noa@example.com',
        firstName: 'Noa',
        iaaGroup: 'GROUP_A',
        lastName: 'Castro',
        role: 'CREATOR',
        userId: 1,
      },
      {
        completionPercentage: 71,
        email: 'iago@example.com',
        firstName: 'Iago',
        iaaGroup: 'GROUP_B',
        lastName: 'Rey',
        role: 'PARTICIPANT',
        userId: 2,
      },
    ],
    projectType: 'NER',
    setupCompleted: true,
    ...overrides,
  };
}

export function annotationStep(overrides: Partial<AnnotationStep> = {}): AnnotationStep {
  return {
    annotation: null,
    completed: false,
    datasetItemId: 10,
    datasetItemIndex: 1,
    preview: 'Marta lives in Vigo',
    rowValues: { text: 'Marta lives in Vigo' },
    sourceMimeType: 'text/csv',
    sourceName: 'news.csv',
    stepIndex: 1,
    totalStepsForItem: 2,
    warning: false,
    ...overrides,
  };
}

export function annotationWorkspace(
  overrides: Partial<ProjectAnnotationWorkspace> = {},
): ProjectAnnotationWorkspace {
  const steps = overrides.steps ?? [annotationStep()];

  return {
    annotationTargetColumn: 'text',
    completedSteps: 0,
    completionPercentage: 0,
    firstPendingStepIndex: 1,
    labels: projectDetail().labels,
    limit: 50,
    offset: 0,
    projectId: 1,
    projectType: 'NER',
    totalSteps: steps.length,
    ...overrides,
    steps,
  };
}
