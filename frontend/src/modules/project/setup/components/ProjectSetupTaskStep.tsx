import { useTranslation } from 'react-i18next';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';
import { ProjectTypeSelector } from '@/modules/project/setup/components/ProjectTypeSelector';
import { ProjectSetupLabelsSection } from '@/modules/project/setup/components/sections/ProjectSetupLabelsSection';
import { type ProjectSetupStepState } from '@/modules/project/setup/hooks/useProjectSetupStep';

type ProjectSetupTaskStepProps = Readonly<{
  setup: ProjectSetupStepState;
  onBack: () => void;
  onContinue: () => void;
}>;

export function ProjectSetupTaskStep({ setup, onBack, onContinue }: ProjectSetupTaskStepProps) {
  const { t } = useTranslation();

  return (
    <ProjectCreateStepLayout
      canContinue={setup.isTaskReady}
      onBack={onBack}
      onContinue={onContinue}
      title={t('project.create.steps.task')}
    >
      <div className="space-y-8">
        <ProjectTypeSelector
          disabledTypes={setup.isNerDatasetCompatible ? [] : ['NER']}
          onChange={setup.handleProjectTypeChange}
          value={setup.projectType}
        />

        {setup.requiresLabels && (
          <ProjectSetupLabelsSection
            canUseCsvColumnsAsLabels={setup.canUseCsvColumnsAsLabels}
            labelEditor={setup.labelEditor}
            labels={setup.labels}
            onUseCsvColumnsAsLabelsChange={setup.handleUseCsvColumnsAsLabelsChange}
            shouldShowClassificationLabelMinError={setup.shouldShowClassificationLabelMinError}
            useCsvColumnsAsLabels={setup.isCsvLabelModeEnabled}
          />
        )}
      </div>
    </ProjectCreateStepLayout>
  );
}
