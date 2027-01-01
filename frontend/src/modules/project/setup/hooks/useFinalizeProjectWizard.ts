import { toast } from 'sonner';
import {
  useAssignProjectParticipantsMutation,
  useConfigureProjectSetupMutation,
  useProjectCreateMutation,
  useUploadProjectDatasetMutation,
} from '@/modules/project/shared/hooks/useProjectQueries';
import {
  cleanupIncompleteProject,
  getAssignParticipantsErrorMessage,
  getCreateProjectErrorMessage,
  getProjectSetupErrorMessage,
  getUploadDatasetErrorMessage,
} from '@/modules/project/shared/services/projectService';
import type {
  ConfigureProjectSetupPayload,
  CreateProjectPayload,
  ProjectParticipantAssignment,
} from '@/modules/project/shared/types/project';

type FinalizeProjectWizardInput = Readonly<{
  files: File[];
  groupId: number;
  participantAssignments: ProjectParticipantAssignment[];
  projectInfo: CreateProjectPayload;
  setupPayload: ConfigureProjectSetupPayload;
}>;

type FinalizeProjectWizardResult =
  | Readonly<{
      ok: true;
      projectId: number;
    }>
  | Readonly<{
      ok: false;
    }>;

type FinalizeProjectWizardState = Readonly<{
  finalizeProjectWizard: (
    input: FinalizeProjectWizardInput,
  ) => Promise<FinalizeProjectWizardResult>;
  isFinalizingProject: boolean;
}>;

export function useFinalizeProjectWizard(): FinalizeProjectWizardState {
  const projectCreateMutation = useProjectCreateMutation();
  const uploadDatasetMutation = useUploadProjectDatasetMutation();
  const configureProjectSetupMutation = useConfigureProjectSetupMutation();
  const assignProjectParticipantsMutation = useAssignProjectParticipantsMutation();

  const ensureProjectCreated = async ({
    groupId,
    projectInfo,
  }: Pick<FinalizeProjectWizardInput, 'groupId' | 'projectInfo'>): Promise<number | null> => {
    try {
      const createdProject = await projectCreateMutation.mutateAsync({
        groupId,
        payload: projectInfo,
      });

      return createdProject.id;
    } catch (error) {
      toast.error(getCreateProjectErrorMessage(error));
      return null;
    }
  };

  const uploadDataset = async ({
    files,
    groupId,
    projectId,
  }: Pick<FinalizeProjectWizardInput, 'files' | 'groupId'> & {
    projectId: number;
  }): Promise<boolean> => {
    try {
      await uploadDatasetMutation.mutateAsync({
        groupId,
        projectId,
        files,
      });
      return true;
    } catch (error) {
      toast.error(getUploadDatasetErrorMessage(error));
      return false;
    }
  };

  const configureSetup = async ({
    groupId,
    projectId,
    setupPayload,
  }: Pick<FinalizeProjectWizardInput, 'groupId' | 'setupPayload'> & {
    projectId: number;
  }): Promise<boolean> => {
    try {
      await configureProjectSetupMutation.mutateAsync({
        groupId,
        projectId,
        payload: setupPayload,
      });
      return true;
    } catch (error) {
      toast.error(getProjectSetupErrorMessage(error));
      return false;
    }
  };

  const assignParticipants = async ({
    groupId,
    participantAssignments,
    projectId,
  }: Pick<FinalizeProjectWizardInput, 'groupId' | 'participantAssignments'> & {
    projectId: number;
  }): Promise<boolean> => {
    try {
      await assignProjectParticipantsMutation.mutateAsync({
        groupId,
        projectId,
        payload: { participantAssignments },
      });
      return true;
    } catch (error) {
      toast.error(getAssignParticipantsErrorMessage(error));
      return false;
    }
  };

  const cleanupFailedProject = async (groupId: number, projectId: number) => {
    try {
      await cleanupIncompleteProject(groupId, projectId);
    } catch (deleteError) {
      console.error('Failed to cleanup project after wizard error', deleteError);
    }
  };

  const finalizeProjectWizard = async (
    input: FinalizeProjectWizardInput,
  ): Promise<FinalizeProjectWizardResult> => {
    const projectId = await ensureProjectCreated(input);
    if (projectId === null) {
      return { ok: false };
    }

    const isCompleted =
      (await uploadDataset({ ...input, projectId })) &&
      (await configureSetup({ ...input, projectId })) &&
      (await assignParticipants({ ...input, projectId }));

    if (!isCompleted) {
      await cleanupFailedProject(input.groupId, projectId);
      return { ok: false };
    }

    return { ok: true, projectId };
  };

  return {
    finalizeProjectWizard,
    isFinalizingProject:
      projectCreateMutation.isPending ||
      uploadDatasetMutation.isPending ||
      configureProjectSetupMutation.isPending ||
      assignProjectParticipantsMutation.isPending,
  };
}
