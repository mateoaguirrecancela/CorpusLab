import { type FormEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { INITIAL_VERIFY_RESET_CODE_STATE } from '@/modules/auth/constants/resetPassword';
import {
  createVerifyResetCodeSchema,
  type VerifyResetCodeFormValues,
} from '@/modules/auth/schemas/authFormSchemas';
import {
  getForgotPasswordErrorMessage,
  requestPasswordReset,
  verifyResetCode,
} from '@/modules/auth/services/authService';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';
import { type VerifyResetCodeFormState } from '@/modules/auth/types/resetPassword';
import { useAuthFormController } from '@/modules/auth/hooks/useAuthFormController';
import { useResendCooldown } from '@/modules/auth/hooks/useResendCooldown';

const VERIFY_RESET_CODE_FIELDS = [
  'code',
] as const satisfies readonly (keyof VerifyResetCodeFormValues)[];

type UseVerifyResetCodeFormOptions = {
  email: string;
  initialErrorMessage: string;
  onVerified: (code: string) => void;
};

export function useVerifyResetCodeForm({
  email,
  initialErrorMessage,
  onVerified,
}: UseVerifyResetCodeFormOptions) {
  const { t } = useTranslation();
  const registerCodeSent = usePasswordResetStore((state) => state.registerCodeSent);
  const resendCooldown = useResendCooldown();
  const [isResending, setIsResending] = useState(false);
  const verifyResetCodeSchema = useMemo(() => createVerifyResetCodeSchema(t), [t]);
  const {
    form,
    canSubmit,
    fieldErrors,
    isSubmitting,
    errorMessage,
    successMessage,
    setErrorMessage,
    setSuccessMessage,
    submitForm,
    updateField,
    methods: { clearErrors, reset, trigger },
  } = useAuthFormController<VerifyResetCodeFormValues>({
    defaultValues: INITIAL_VERIFY_RESET_CODE_STATE,
    fieldNames: VERIFY_RESET_CODE_FIELDS,
    initialErrorMessage,
    schema: verifyResetCodeSchema,
  });

  const verifyResetCodeValues: VerifyResetCodeFormState = form;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    await submitForm({
      event,
      invalidMessage: t('auth.resetPassword.invalidCode'),
      onError: (error) => setErrorMessage(getForgotPasswordErrorMessage(error)),
      onValid: async (values) => {
        await verifyResetCode({ email, code: values.code });
        onVerified(values.code);
      },
    });
  };

  const handleResend = async () => {
    setIsResending(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await requestPasswordReset({ email });
      registerCodeSent(email);
      reset(INITIAL_VERIFY_RESET_CODE_STATE);
      // `reset` does not recalculate `isValid`; validate again without showing errors.
      await trigger();
      clearErrors();
      setSuccessMessage(response.message);
    } catch (error) {
      setErrorMessage(getForgotPasswordErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  return {
    form: verifyResetCodeValues,
    canSubmit: canSubmit && !isResending,
    fieldErrors,
    isSubmitting,
    isResending,
    resendCooldown,
    errorMessage,
    successMessage,
    updateField,
    handleSubmit,
    handleResend,
  };
}
