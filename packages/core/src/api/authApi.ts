import { accountSchema, loginResponseSchema } from '../domain/schemas';
import type { Account, LoginInput, LoginResponse } from '../domain/types';
import { request } from './httpClient';

export function login(input: LoginInput, signal?: AbortSignal): Promise<LoginResponse> {
  return request('/api/auth/login', {
    method: 'POST',
    body: input,
    schema: loginResponseSchema,
    auth: false,
    signal,
  });
}

export function me(signal?: AbortSignal): Promise<Account> {
  return request('/api/auth/me', { schema: accountSchema, signal });
}

export const authApi = { login, me } as const;
