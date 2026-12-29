import { type FieldErrors } from 'react-hook-form';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { type ResearchGroupFormValues } from '@/modules/researchgroup/schemas/researchGroupFormSchemas';

type ResearchGroupFormFieldsProps = Readonly<{
  description: string;
  descriptionId: string;
  descriptionLabel: string;
  errors: FieldErrors<ResearchGroupFormValues>;
  name: string;
  nameId: string;
  nameLabel: string;
  onDescriptionChange: (value: string) => void;
  onNameChange: (value: string) => void;
}>;

export function ResearchGroupFormFields({
  description,
  descriptionId,
  descriptionLabel,
  errors,
  name,
  nameId,
  nameLabel,
  onDescriptionChange,
  onNameChange,
}: ResearchGroupFormFieldsProps) {
  return (
    <div className="space-y-4">
      <FormFieldControl
        id={nameId}
        inputProps={{
          autoFocus: true,
          maxLength: 256,
          required: true,
        }}
        label={nameLabel}
        message={errors.name?.message}
        onValueChange={onNameChange}
        required
        value={name}
      />

      <FormFieldControl
        controlType="textarea"
        optional
        id={descriptionId}
        label={descriptionLabel}
        message={errors.description?.message}
        onValueChange={onDescriptionChange}
        textareaProps={{
          maxLength: 2048,
        }}
        value={description}
      />
    </div>
  );
}
