import type { AuthMessageResponse } from '@/modules/auth/types/common';

export type VerifyResetCodeFormState = {
  code: string;
};

export type VerifyResetCodePayload = {
  email: string;
  code: string;
};

export type ResetPasswordFormState = {
  newPassword: string;
  confirmPassword: string;
};

export type ResetPasswordPayload = {
  email: string;
  code: string;
  newPassword: string;
};

export type ResetPasswordResponse = AuthMessageResponse;
