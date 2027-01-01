import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ResearchGroupFormFields } from '@/modules/researchgroup/components/ResearchGroupFormFields';
import { useUpdateResearchGroupMutation } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import {
  createResearchGroupFormSchema,
  type ResearchGroupFormValues,
} from '@/modules/researchgroup/schemas/researchGroupFormSchemas';
import { getUpdateGroupErrorMessage } from '@/modules/researchgroup/services/researchGroupService';
import {
  buildResearchGroupFormValues,
  canSubmitResearchGroupForm,
  DIRTY_VALIDATED_FIELD_OPTIONS,
  toResearchGroupPayload,
} from '@/modules/researchgroup/utils/researchGroupForm';

type EditResearchGroupDialogProps = {
  groupId: number;
  initialName: string;
  initialDescription: string | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

export function EditResearchGroupDialog({
  groupId,
  initialName,
  initialDescription,
  onOpenChange,
  open,
}: Readonly<EditResearchGroupDialogProps>) {
  const { t } = useTranslation();
  const updateGroupMutation = useUpdateResearchGroupMutation(groupId);
  const researchGroupSchema = useMemo(() => createResearchGroupFormSchema(t), [t]);
  const defaultFormValues = useMemo<ResearchGroupFormValues>(
    () => buildResearchGroupFormValues(initialName, initialDescription),
    [initialDescription, initialName],
  );
  const form = useForm<ResearchGroupFormValues>({
    defaultValues: defaultFormValues,
    mode: 'onChange',
    resolver: zodResolver(researchGroupSchema),
  });
  const {
    control,
    formState: { errors, isValid },
    handleSubmit,
    reset,
    setValue,
  } = form;
  const name = useWatch({ control, name: 'name' });
  const description = useWatch({ control, name: 'description' });
  const isSaving = updateGroupMutation.isPending;
  const values = { description, name };
  const canSave = canSubmitResearchGroupForm({
    initialValues: defaultFormValues,
    isPending: isSaving,
    isValid,
    values,
  });

  // It is opened from outside, so while closed it keeps the values of the group, saved ones included.
  useEffect(() => {
    if (!open) {
      reset(defaultFormValues);
    }
  }, [defaultFormValues, open, reset]);

  const submitForm = async (values: ResearchGroupFormValues) => {
    try {
      await updateGroupMutation.mutateAsync(toResearchGroupPayload(values));
      onOpenChange(false);
      toast.success(t('researchGroup.edit.updateSuccess'));
    } catch (error) {
      toast.error(getUpdateGroupErrorMessage(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('researchGroup.edit.title')}</DialogTitle>
        </DialogHeader>

        <ResearchGroupFormFields
          description={description}
          descriptionId="edit-group-description"
          descriptionLabel={t('researchGroup.edit.descriptionLabel')}
          errors={errors}
          name={name}
          nameId="edit-group-name"
          nameLabel={t('researchGroup.edit.nameLabel')}
          onDescriptionChange={(nextDescription) =>
            setValue('description', nextDescription, DIRTY_VALIDATED_FIELD_OPTIONS)
          }
          onNameChange={(nextName) => setValue('name', nextName, DIRTY_VALIDATED_FIELD_OPTIONS)}
        />

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t('common.actions.cancel')}
          </DialogClose>
          <LoadingButton
            disabled={!canSave}
            isLoading={isSaving}
            loadingLabel={t('common.actions.saving')}
            onClick={() => void handleSubmit(submitForm)()}
          >
            {t('researchGroup.edit.submit')}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
