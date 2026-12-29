import { useTranslation } from 'react-i18next';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';
import { ProjectSetupGuidelineSection } from '@/modules/project/setup/components/sections/ProjectSetupGuidelineSection';
import { type ProjectSetupStepState } from '@/modules/project/setup/hooks/useProjectSetupStep';

type ProjectSetupGuidelineStepProps = Readonly<{
  setup: ProjectSetupStepState;
  onBack: () => void;
}>;

export function ProjectSetupGuidelineStep({ setup, onBack }: ProjectSetupGuidelineStepProps) {
  const { t } = useTranslation();

  return (
    <ProjectCreateStepLayout
      canContinue={setup.canSaveSetup}
      isSaving={setup.isPreparingSetup}
      onBack={onBack}
      onContinue={() => void setup.handleSaveProjectSetup()}
      savingLabel={t('project.create.savingSetup')}
      title={t('project.create.guidelineSectionTitle')}
    >
      <ProjectSetupGuidelineSection
        guidelineMode={setup.guidelineMode}
        guidelinePdfErrorMessage={setup.setupErrors.guidelinePdfFile?.message}
        guidelinePdfFile={setup.guidelinePdfFile}
        guidelineText={setup.guidelineText}
        guidelineTextErrorMessage={setup.setupErrors.guidelineText?.message}
        onGuidelineModeChange={setup.handleGuidelineModeChange}
        onGuidelinePdfRejected={setup.handleGuidelinePdfRejected}
        onGuidelinePdfRemove={setup.handleGuidelinePdfRemove}
        onGuidelinePdfSelected={setup.handleGuidelinePdfSelected}
        onGuidelineTextChange={setup.handleGuidelineTextChange}
      />
    </ProjectCreateStepLayout>
  );
}
