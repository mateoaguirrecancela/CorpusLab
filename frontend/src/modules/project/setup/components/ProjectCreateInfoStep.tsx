import { useTranslation } from 'react-i18next';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';

type GroupOption = Readonly<{
  id: number;
  name: string;
}>;

type ProjectCreateInfoStepProps = Readonly<{
  groups: GroupOption[];
  isGroupLocked: boolean;
  selectedGroupId: string;
  name: string;
  description: string;
  canContinue: boolean;
  descriptionErrorMessage?: string;
  nameErrorMessage?: string;
  selectedGroupErrorMessage?: string;
  onGroupChange: (groupId: string) => void;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onContinue: () => void;
}>;

export function ProjectCreateInfoStep({
  groups,
  isGroupLocked,
  selectedGroupId,
  name,
  description,
  canContinue,
  descriptionErrorMessage,
  nameErrorMessage,
  selectedGroupErrorMessage,
  onGroupChange,
  onNameChange,
  onDescriptionChange,
  onContinue,
}: ProjectCreateInfoStepProps) {
  const { t } = useTranslation();

  return (
    <ProjectCreateStepLayout
      canContinue={canContinue}
      onContinue={onContinue}
      title={t('project.create.steps.info')}
    >
      <div className="space-y-4">
        <FormFieldControl
          controlType="select"
          id="create-project-group"
          label={t('project.create.groupLabel')}
          onValueChange={onGroupChange}
          options={groups.map((group) => ({
            label: group.name,
            value: String(group.id),
          }))}
          required
          selectProps={{
            disabled: isGroupLocked,
            required: true,
          }}
          message={selectedGroupErrorMessage}
          value={selectedGroupId}
        />

        <FormFieldControl
          id="create-project-name-page"
          inputProps={{
            maxLength: 256,
            required: true,
          }}
          label={t('project.create.nameLabel')}
          message={nameErrorMessage}
          onValueChange={onNameChange}
          required
          value={name}
        />

        <FormFieldControl
          controlType="textarea"
          id="create-project-description-page"
          optional
          label={t('project.create.descriptionLabel')}
          onValueChange={onDescriptionChange}
          textareaProps={{
            className: 'min-h-28',
            maxLength: 2048,
          }}
          value={description}
          message={descriptionErrorMessage}
        />
      </div>
    </ProjectCreateStepLayout>
  );
}
