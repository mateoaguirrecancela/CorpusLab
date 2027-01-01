import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';
import {
  useProjectAnnotationWorkspaceQuery,
  useProjectDetailQuery,
  useProjectParticipantAnnotationWorkspaceQuery,
} from '@/modules/project/shared/hooks/useProjectQueries';
import {
  getProjectAnnotationLoadErrorMessage,
  getProjectDetailLoadErrorMessage,
} from '@/modules/project/shared/services/projectService';
import type {
  ProjectAnnotationWorkspace,
  ProjectDetail,
  ProjectDetailParticipant,
  ProjectSetupLabel,
  ProjectType,
} from '@/modules/project/shared/types/project';
import { ANNOTATION_PAGE_SIZE } from '@/modules/project/annotation/utils/annotationPageUtils';

type UseAnnotationWorkspaceParams = Readonly<{
  annotationOffset: number;
  isInvalidProjectId: boolean;
  isReviewMode: boolean;
  numericProjectId: number;
  reviewedParticipantUserId: number | null;
}>;

type UseAnnotationWorkspaceResult = Readonly<{
  annotationProjectType: ProjectType;
  annotationTargetColumn: string | null;
  annotationWorkspace: ProjectAnnotationWorkspace | undefined;
  canRenderWorkspace: boolean;
  detailErrorMessage: string;
  workspaceErrorMessage: string;
  isAnnotationWorkspaceLoading: boolean;
  isProjectLoading: boolean;
  labels: ProjectSetupLabel[];
  project: ProjectDetail | undefined;
  reviewedParticipant: ProjectDetailParticipant | null;
  totalSteps: number;
}>;

export function useAnnotationWorkspace({
  annotationOffset,
  isInvalidProjectId,
  isReviewMode,
  numericProjectId,
  reviewedParticipantUserId,
}: UseAnnotationWorkspaceParams): UseAnnotationWorkspaceResult {
  const { t } = useTranslation();
  const projectQuery = useProjectDetailQuery(numericProjectId);
  const { data: project, isLoading: isProjectLoading } = projectQuery;

  const ownAnnotationWorkspaceQuery = useProjectAnnotationWorkspaceQuery(
    numericProjectId,
    annotationOffset,
    ANNOTATION_PAGE_SIZE,
    { enabled: !isReviewMode },
  );

  const participantAnnotationWorkspaceQuery = useProjectParticipantAnnotationWorkspaceQuery(
    numericProjectId,
    reviewedParticipantUserId ?? 0,
    annotationOffset,
    ANNOTATION_PAGE_SIZE,
    { enabled: isReviewMode },
  );

  const annotationWorkspaceQuery = isReviewMode
    ? participantAnnotationWorkspaceQuery
    : ownAnnotationWorkspaceQuery;
  const { data: annotationWorkspace, isLoading: isAnnotationWorkspaceLoading } =
    annotationWorkspaceQuery;

  const reviewedParticipant = useMemo(() => {
    if (!project || reviewedParticipantUserId == null) {
      return null;
    }

    return (
      project.participants.find(
        (participant) => participant.userId === reviewedParticipantUserId,
      ) ?? null
    );
  }, [project, reviewedParticipantUserId]);

  const projectErrorMessage = useLoadErrorMessage(
    projectQuery,
    getProjectDetailLoadErrorMessage,
    'project-annotation-detail-load-error',
  );
  const detailErrorMessage = isInvalidProjectId
    ? t('project.annotationPage.errors.invalidId')
    : projectErrorMessage;
  const workspaceErrorMessage = useLoadErrorMessage(
    annotationWorkspaceQuery,
    getProjectAnnotationLoadErrorMessage,
    'project-annotation-workspace-load-error',
  );

  const annotationProjectType =
    annotationWorkspace?.projectType ?? project?.projectType ?? 'TEXT_CLASSIFICATION_SIMPLE';
  const annotationTargetColumn =
    annotationWorkspace?.annotationTargetColumn ?? project?.annotationTargetColumn ?? null;
  const labels = useMemo(
    () => annotationWorkspace?.labels ?? project?.labels ?? [],
    [annotationWorkspace?.labels, project?.labels],
  );
  const totalSteps = annotationWorkspace?.totalSteps ?? 0;
  const canRenderWorkspace =
    !isProjectLoading &&
    !isAnnotationWorkspaceLoading &&
    detailErrorMessage.length === 0 &&
    project != null &&
    annotationWorkspace != null;

  return {
    annotationProjectType,
    annotationTargetColumn,
    annotationWorkspace,
    canRenderWorkspace,
    detailErrorMessage,
    isAnnotationWorkspaceLoading,
    isProjectLoading,
    labels,
    project,
    reviewedParticipant,
    totalSteps,
    workspaceErrorMessage,
  };
}
