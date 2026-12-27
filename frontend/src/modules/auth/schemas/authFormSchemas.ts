import { type TFunction } from 'i18next';
import { z } from 'zod';
import { isAtLeast16YearsOld } from '@/modules/auth/utils/validation';

const MAX_PASSWORD_BYTES = 72;

/** Same rules as the backend, which cannot hash more than 72 bytes. */
function createNewPasswordSchema(t: TFunction) {
  return z
    .string()
    .min(8, t('auth.signup.passwordLength'))
    .refine((value) => value.trim().length > 0, t('auth.validation.passwordBlank'))
    .refine(
      (value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES,
      t('auth.validation.passwordMax'),
    );
}

export function createLoginSchema(t: TFunction) {
  return z
    .object({
      email: z
        .string()
        .trim()
        .min(1, t('auth.login.required'))
        .max(254, t('auth.validation.emailMax'))
        .email(t('auth.login.invalidEmail')),
      password: z.string().min(8, t('auth.signup.passwordLength')),
    })
    .strict();
}

export function createSignupSchema(t: TFunction) {
  return z
    .object({
      birth: z
        .string()
        .min(1, t('common.validation.required'))
        .refine(isAtLeast16YearsOld, t('auth.signup.underAge')),
      city: z
        .string()
        .trim()
        .min(1, t('common.validation.required'))
        .max(128, t('auth.validation.cityMax')),
      countryCode: z.string().length(2, t('common.validation.required')),
      email: z
        .string()
        .trim()
        .min(1, t('common.validation.required'))
        .max(254, t('auth.validation.emailMax'))
        .email(t('auth.signup.invalidEmail')),
      firstName: z
        .string()
        .trim()
        .min(1, t('common.validation.required'))
        .max(128, t('auth.validation.nameMax')),
      gender: z
        .enum(['', 'MALE', 'FEMALE', 'OTHER'])
        .refine((value) => value.length > 0, t('common.validation.required')),
      lastName: z
        .string()
        .trim()
        .min(1, t('common.validation.required'))
        .max(128, t('auth.validation.nameMax')),
      password: createNewPasswordSchema(t),
    })
    .strict();
}

export function createForgotPasswordSchema(t: TFunction) {
  return z
    .object({
      email: z
        .string()
        .trim()
        .min(1, t('auth.forgotPassword.required'))
        .max(254, t('auth.validation.emailMax'))
        .email(t('auth.login.invalidEmail')),
    })
    .strict();
}

export function createVerifyResetCodeSchema(t: TFunction) {
  return z
    .object({
      code: z.string().regex(/^\d{6}$/, t('auth.resetPassword.invalidCode')),
    })
    .strict();
}

export function createResetPasswordSchema(t: TFunction) {
  return z
    .object({
      confirmPassword: z.string().min(8, t('auth.signup.passwordLength')),
      newPassword: createNewPasswordSchema(t),
    })
    .strict()
    .refine((value) => value.confirmPassword === value.newPassword, {
      message: t('auth.resetPassword.passwordMismatch'),
      path: ['confirmPassword'],
    });
}

export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;
export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type ResetPasswordFormValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;
export type SignupFormValues = z.infer<ReturnType<typeof createSignupSchema>>;
export type VerifyResetCodeFormValues = z.infer<ReturnType<typeof createVerifyResetCodeSchema>>;
