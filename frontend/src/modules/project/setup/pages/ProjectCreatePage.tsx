import { useTranslation } from 'react-i18next';
import { BackButton } from '@/components/common/BackButton';
import { PageContainer } from '@/components/common/PageContainer';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ProjectCreateDatasetStep } from '@/modules/project/setup/components/ProjectCreateDatasetStep';
import { ProjectCreateInfoStep } from '@/modules/project/setup/components/ProjectCreateInfoStep';
import { ProjectCreateProgress } from '@/modules/project/setup/components/ProjectCreateProgress';
import { ProjectAssignmentStep } from '@/modules/project/participants/components/ProjectAssignmentStep';
import { ProjectSetupStep } from '@/modules/project/setup/components/ProjectSetupStep';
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

  const mainStepContent = (() => {
    if (isLoadingGroups) {
      return <EmptyState status="loading">{t('project.create.loadingGroups')}</EmptyState>;
    }

    if (manageableGroups.length === 0) {
      return <EmptyState>{t('project.create.noGroups')}</EmptyState>;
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
          canContinue={canUploadDataset}
          onBack={goToInfoStep}
          onContinue={goToSetupStep}
          onFilesRejected={rejectFiles}
          onFilesSelected={selectFiles}
          onRemoveFile={removeFile}
          selectedFiles={selectedFiles}
        />
      );
    }

    if (currentStep === 3 && isPositiveId(numericGroupId)) {
      return (
        <ProjectSetupStep
          datasetFiles={selectedFiles}
          onBack={() => setCurrentStep(2)}
          onCompleted={(payload) => void setupCompleted(payload)}
        />
      );
    }

    if (currentStep === 4 && isPositiveId(numericGroupId) && projectSetupPayload !== null) {
      return (
        <ProjectAssignmentStep
          groupId={numericGroupId}
          isSubmitting={isFinalizingProject}
          onBack={() => setCurrentStep(3)}
          onCompleted={(participantAssignments) => void finalizeProject(participantAssignments)}
        />
      );
    }

    return null;
  })();

  return (
    <PageContainer>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <BackButton fallbackTo={backFallbackPath} />
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-title">{t('project.create.pageTitle')}</h1>
          </CardHeader>
          <CardContent>
            <ProjectCreateProgress currentStep={currentStep} />

            {mainStepContent}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
