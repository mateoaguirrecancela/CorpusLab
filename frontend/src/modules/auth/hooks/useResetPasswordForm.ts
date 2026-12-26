import { type FormEvent, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { INITIAL_RESET_PASSWORD_STATE } from '@/modules/auth/constants/resetPassword';
import {
  createResetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/modules/auth/schemas/authFormSchemas';
import { getResetPasswordErrorMessage, resetPassword } from '@/modules/auth/services/authService';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';
import { type ResetPasswordFormState } from '@/modules/auth/types/resetPassword';
import { useAuthFormController } from '@/modules/auth/hooks/useAuthFormController';
import { getApiErrorStatus } from '@/shared/api/apiErrors';

const RESET_PASSWORD_FIELDS = [
  'confirmPassword',
  'newPassword',
] as const satisfies readonly (keyof ResetPasswordFormValues)[];

type UseResetPasswordFormOptions = {
  email: string;
  code: string;
  onCodeRejected: (errorMessage: string) => void;
};

export function useResetPasswordForm({ email, code, onCodeRejected }: UseResetPasswordFormOptions) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clearPasswordReset = usePasswordResetStore((state) => state.clear);
  const resetPasswordSchema = useMemo(() => createResetPasswordSchema(t), [t]);
  const {
    form,
    canSubmit,
    fieldErrors,
    isSubmitting,
    errorMessage,
    setErrorMessage,
    submitForm,
    updateField,
    methods: { resetField },
  } = useAuthFormController<ResetPasswordFormValues>({
    defaultValues: INITIAL_RESET_PASSWORD_STATE,
    fieldNames: RESET_PASSWORD_FIELDS,
    schema: resetPasswordSchema,
  });

  const resetPasswordValues: ResetPasswordFormState = form;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    await submitForm({
      event,
      invalidMessage: t('auth.resetPassword.required'),
      onError: (error) => {
        const message = getResetPasswordErrorMessage(error);
        // The code was already verified, so it has expired or been replaced since then.
        if (getApiErrorStatus(error) === 400) {
          onCodeRejected(message);
          return;
        }
        setErrorMessage(message);
      },
      onValid: async (values) => {
        const response = await resetPassword({ email, code, newPassword: values.newPassword });
        resetField('newPassword');
        resetField('confirmPassword');
        clearPasswordReset();
        // Shown here because this form is no longer mounted in the login.
        toast.success(response.message);
        navigate('/auth/login', { replace: true });
      },
    });
  };

  return {
    form: resetPasswordValues,
    canSubmit,
    fieldErrors,
    isSubmitting,
    errorMessage,
    updateField,
    handleSubmit,
  };
}
