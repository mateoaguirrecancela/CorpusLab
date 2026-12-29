import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';

type ProjectSetupFooterActionsProps = Readonly<{
  canSaveSetup: boolean;
  isPreparingSetup: boolean;
  onBack: () => void;
  onSave: () => void;
}>;

export function ProjectSetupFooterActions({
  canSaveSetup,
  isPreparingSetup,
  onBack,
  onSave,
}: ProjectSetupFooterActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex justify-end gap-3">
      <Button onClick={onBack} type="button" variant="outline">
        {t('project.create.previousStepSimple')}
      </Button>
      <LoadingButton
        disabled={!canSaveSetup}
        onClick={onSave}
        isLoading={isPreparingSetup}
        loadingLabel={t('project.create.savingSetup')}
      >
        {t('project.create.nextStepSimple')}
      </LoadingButton>
    </div>
  );
}
