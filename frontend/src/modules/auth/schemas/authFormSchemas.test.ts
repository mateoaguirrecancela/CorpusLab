import { describe, expect, it } from 'vitest';
import { type TFunction } from 'i18next';
import {
  createForgotPasswordSchema,
  createLoginSchema,
  createResetPasswordSchema,
  createSignupSchema,
  createVerifyResetCodeSchema,
} from '@/modules/auth/schemas/authFormSchemas';

const t = ((key: string) => key) as TFunction;

function isoDateYearsAgo(years: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date.toISOString().slice(0, 10);
}

describe('createLoginSchema', () => {
  const schema = createLoginSchema(t);

  it('accepts a valid login', () => {
    expect(schema.safeParse({ email: 'a@b.com', password: 'password1' }).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    expect(schema.safeParse({ email: 'not-an-email', password: 'password1' }).success).toBe(false);
  });

  it('rejects a short password', () => {
    expect(schema.safeParse({ email: 'a@b.com', password: 'short' }).success).toBe(false);
  });

  it('rejects unknown fields (strict schema)', () => {
    expect(schema.safeParse({ email: 'a@b.com', password: 'password1', extra: 'x' }).success).toBe(
      false,
    );
  });
});

describe('createSignupSchema', () => {
  const schema = createSignupSchema(t);

  const validPayload = {
    email: 'a@b.com',
    firstName: 'Jane',
    lastName: 'Doe',
    birth: isoDateYearsAgo(20),
    gender: 'FEMALE',
    countryCode: 'ES',
    city: 'Coruna',
    password: 'password1',
  };

  it('accepts a fully valid signup', () => {
    expect(schema.safeParse(validPayload).success).toBe(true);
  });

  it('rejects an underage birth date', () => {
    const result = schema.safeParse({ ...validPayload, birth: isoDateYearsAgo(10) });
    expect(result.success).toBe(false);
  });

  it('rejects an empty gender', () => {
    expect(schema.safeParse({ ...validPayload, gender: '' }).success).toBe(false);
  });

  it('rejects a country code that is not exactly 2 characters', () => {
    expect(schema.safeParse({ ...validPayload, countryCode: 'ESP' }).success).toBe(false);
  });
});

describe('createForgotPasswordSchema', () => {
  const schema = createForgotPasswordSchema(t);

  it('requires a valid email', () => {
    expect(schema.safeParse({ email: 'a@b.com' }).success).toBe(true);
    expect(schema.safeParse({ email: '' }).success).toBe(false);
  });
});

describe('createResetPasswordSchema', () => {
  const schema = createResetPasswordSchema(t);

  it('accepts matching passwords', () => {
    expect(
      schema.safeParse({
        newPassword: 'password1',
        confirmPassword: 'password1',
      }).success,
    ).toBe(true);
  });

  it('rejects mismatched passwords, attaching the error to confirmPassword', () => {
    const result = schema.safeParse({
      newPassword: 'password1',
      confirmPassword: 'password2',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['confirmPassword']);
    }
  });

  it.each([
    ['only spaces', ' '.repeat(8), 'auth.validation.passwordBlank'],
    ['more than 72 bytes', 'ñ'.repeat(37), 'auth.validation.passwordMax'],
  ])('rejects a password with %s, like the backend', (_, password, message) => {
    const result = schema.safeParse({ newPassword: password, confirmPassword: password });

    expect(result.error?.issues[0]).toMatchObject({ path: ['newPassword'], message });
  });

  it('accepts a password of exactly 72 bytes', () => {
    const password = 'ñ'.repeat(36);

    expect(schema.safeParse({ newPassword: password, confirmPassword: password }).success).toBe(
      true,
    );
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(schema.safeParse({ newPassword: 'short', confirmPassword: 'short' }).success).toBe(
      false,
    );
  });
});

describe('createVerifyResetCodeSchema', () => {
  const schema = createVerifyResetCodeSchema(t);

  it('accepts exactly 6 digits', () => {
    expect(schema.safeParse({ code: '012345' }).success).toBe(true);
  });

  it.each(['', '12345', '1234567', '12a456'])('rejects "%s"', (code) => {
    expect(schema.safeParse({ code }).success).toBe(false);
  });
});
