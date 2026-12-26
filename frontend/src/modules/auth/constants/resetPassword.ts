import {
  type ResetPasswordFormState,
  type VerifyResetCodeFormState,
} from '@/modules/auth/types/resetPassword';

export const PASSWORD_RESET_CODE_LENGTH = 6;
export const RESEND_COOLDOWN_SECONDS = 60;

export const INITIAL_VERIFY_RESET_CODE_STATE: VerifyResetCodeFormState = {
  code: '',
};

export const INITIAL_RESET_PASSWORD_STATE: ResetPasswordFormState = {
  newPassword: '',
  confirmPassword: '',
};
