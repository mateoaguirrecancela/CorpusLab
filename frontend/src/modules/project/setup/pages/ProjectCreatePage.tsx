import { useTranslation } from 'react-i18next';
import { BackButton } from '@/components/common/BackButton';
import { PageContainer } from '@/components/common/PageContainer';
import { EmptyState } from '@/components/common/EmptyState';
import { useHideMobileNavigation } from '@/components/layout/useAppShellStore';
import { ProjectCreateDatasetStep } from '@/modules/project/setup/components/ProjectCreateDatasetStep';
import { ProjectCreateInfoStep } from '@/modules/project/setup/components/ProjectCreateInfoStep';
import { ProjectCreateProgress } from '@/modules/project/setup/components/ProjectCreateProgress';
import { ProjectAssignmentStep } from '@/modules/project/participants/components/ProjectAssignmentStep';
import { useProjectAssignmentStep } from '@/modules/project/participants/hooks/useProjectAssignmentStep';
import { ProjectSetupGuidelineStep } from '@/modules/project/setup/components/ProjectSetupGuidelineStep';
import { ProjectSetupTaskStep } from '@/modules/project/setup/components/ProjectSetupTaskStep';
import { ProjectSetupAnnotationTargetField } from '@/modules/project/setup/components/sections/ProjectSetupAnnotationTargetField';
import { useProjectSetupStep } from '@/modules/project/setup/hooks/useProjectSetupStep';
import { useProjectCreatePage } from '@/modules/project/setup/hooks/useProjectCreatePage';
import { isPositiveId } from '@/modules/project/shared/utils/projectFormUtils';

export default function ProjectCreatePage() {
  const { t } = useTranslation();
  const {
    backFallbackPath,
    canCreateProject,
    canUploadDataset,
    currentStep,
    description,
    descriptionErrorMessage,
    finalizeProject,
    goToDatasetStep,
    goToInfoStep,
    goToSetupStep,
    isFinalizingProject,
    isGroupLocked,
    groupsErrorMessage,
    isLoadingGroups,
    manageableGroups,
    name,
    nameErrorMessage,
    numericGroupId,
    projectSetupPayload,
    rejectFiles,
    removeFile,
    selectFiles,
    selectedFiles,
    selectedGroupId,
    selectedGroupErrorMessage,
    setCurrentStep,
    setDescription,
    setName,
    setSelectedGroupId,
    setupCompleted,
  } = useProjectCreatePage();

  // Kept here so going back to a step does not lose what was filled in.
  const setup = useProjectSetupStep({ datasetFiles: selectedFiles, onCompleted: setupCompleted });
  // The researchers of the group are not requested until the team step is reached.
  const hasTeamStep = isPositiveId(numericGroupId) && projectSetupPayload !== null;
  const assignment = useProjectAssignmentStep({
    groupId: hasTeamStep ? numericGroupId : 0,
    onCompleted: finalizeProject,
  });
  const canStart = !isLoadingGroups && manageableGroups.length > 0;
  useHideMobileNavigation(canStart);

  const mainStepContent = (() => {
    if (isLoadingGroups) {
      return (
        <EmptyState className="flex-none" status="loading">
          {t('project.create.loadingGroups')}
        </EmptyState>
      );
    }

    if (groupsErrorMessage.length > 0) {
      return (
        <EmptyState className="flex-none" status="error">
          {groupsErrorMessage}
        </EmptyState>
      );
    }

    if (manageableGroups.length === 0) {
      return <EmptyState className="flex-none">{t('project.create.noGroups')}</EmptyState>;
    }

    if (currentStep === 1) {
      return (
        <ProjectCreateInfoStep
          canContinue={canCreateProject}
          description={description}
          descriptionErrorMessage={descriptionErrorMessage}
          groups={manageableGroups}
          isGroupLocked={isGroupLocked}
          name={name}
          nameErrorMessage={nameErrorMessage}
          onContinue={goToDatasetStep}
          onDescriptionChange={setDescription}
          onGroupChange={setSelectedGroupId}
          onNameChange={setName}
          selectedGroupErrorMessage={selectedGroupErrorMessage}
          selectedGroupId={selectedGroupId}
        />
      );
    }

    if (currentStep === 2) {
      return (
        <ProjectCreateDatasetStep
          annotationTargetField={
            <ProjectSetupAnnotationTargetField
              annotationTargetColumn={setup.annotationTargetColumn}
              csvHeaderOptions={setup.csvHeaderOptions}
              errorMessage={setup.setupErrors.annotationTargetColumn?.message}
              isLoadingCsvHeaders={setup.isLoadingCsvHeaders}
              onChange={setup.handleAnnotationTargetColumnChange}
              requiresAnnotationTargetColumn={setup.requiresAnnotationTargetColumn}
            />
          }
          canContinue={canUploadDataset && setup.isDatasetReady}
          hasCsvFile={setup.requiresAnnotationTargetColumn}
          onBack={goToInfoStep}
          onContinue={goToSetupStep}
          onFilesRejected={rejectFiles}
          onFilesSelected={selectFiles}
          onRemoveFile={removeFile}
          selectedFiles={selectedFiles}
        />
      );
    }

    if (currentStep === 3) {
      return (
        <ProjectSetupTaskStep
          onBack={() => setCurrentStep(2)}
          onContinue={() => setCurrentStep(4)}
          setup={setup}
        />
      );
    }

    if (currentStep === 4) {
      return <ProjectSetupGuidelineStep onBack={() => setCurrentStep(3)} setup={setup} />;
    }

    if (hasTeamStep) {
      return (
        <ProjectAssignmentStep
          assignment={assignment}
          isSubmitting={isFinalizingProject}
          onBack={() => setCurrentStep(4)}
        />
      );
    }

    return null;
  })();

  return (
    <PageContainer className="flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col gap-6 space-y-0 pb-3 md:min-h-dvh md:pb-3">
      <div className="flex items-center gap-2">
        <BackButton fallbackTo={backFallbackPath} />
        <h1 className="text-title">{t('project.create.pageTitle')}</h1>
      </div>

      {canStart && (
        <ProjectCreateProgress
          currentStep={currentStep}
          isDisabled={isFinalizingProject}
          onStepChange={setCurrentStep}
        />
      )}

      {mainStepContent}
    </PageContainer>
  );
}
