import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { authQueryKeys } from '@/modules/auth/queryKeys';
import {
  clearSession,
  getSessionToken,
  hasSessionToken,
  storeAuthenticatedSession,
  storeSessionToken,
} from '@/modules/auth/services/sessionService';

const PROFILE = {
  email: 'bruno@example.test',
  firstName: 'Bruno',
  lastName: 'Test',
  birth: null,
  gender: null,
  countryCode: null,
  city: null,
};

describe('storeAuthenticatedSession', () => {
  it('drops what the previous user loaded and keeps only the new profile', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(['projects', 'my'], [{ id: 1 }]);

    storeAuthenticatedSession(queryClient, { ...PROFILE, token: 'token' });

    expect(getSessionToken()).toBe('token');
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1);
    expect(queryClient.getQueryData(authQueryKeys.profile)).toEqual(PROFILE);
  });
});

describe('clearSession', () => {
  it('removes the token', () => {
    storeSessionToken('token');

    clearSession();

    expect(hasSessionToken()).toBe(false);
  });
});
