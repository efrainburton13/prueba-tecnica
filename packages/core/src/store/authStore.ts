import { create } from 'zustand';

import { authApi } from '../api/authApi';
import { getCoreConfig } from '../config';
import { isApiError } from '../domain/errors';
import type { UserSummary } from '../domain/types';

export type AuthStatus = 'idle' | 'authenticating' | 'authenticated';

export interface AuthState {
  token: string | null;
  user: UserSummary | null;
  status: AuthStatus;

  isAuthenticated: boolean;
  login(username: string, password: string): Promise<void>;
  logout(): Promise<void>;
  hydrate(): Promise<void>;
}

const LOGGED_OUT = {
  token: null,
  user: null,
  status: 'idle',
  isAuthenticated: false,
} as const;

export const useAuthStore = create<AuthState>()((set, get) => ({
  ...LOGGED_OUT,

  async login(username: string, password: string) {
    set({ status: 'authenticating' });
    try {
      const response = await authApi.login({ username, password });

      set({
        token: response.accessToken,
        user: response.user,
        status: 'authenticated',
        isAuthenticated: true,
      });
      await getCoreConfig().storage.set(response.accessToken);
    } catch (error) {
      set({ ...LOGGED_OUT });
      throw error;
    }
  },

  async logout() {
    set({ ...LOGGED_OUT });
    try {
      await getCoreConfig().storage.clear();
    } catch {
    }
  },

  async hydrate() {
    let stored: string | null = null;
    try {
      stored = await getCoreConfig().storage.get();
    } catch {
      stored = null;
    }
    if (!stored) {
      set({ ...LOGGED_OUT });
      return;
    }

    set({ token: stored, status: 'authenticating' });
    try {
      const account = await authApi.me();
      set({
        token: stored,
        user: { id: account.id, username: account.username },
        status: 'authenticated',
        isAuthenticated: true,
      });
    } catch (error) {
      if (!isApiError(error) || error.isUnauthorized) {
        await get().logout();
      } else {
        set({ ...LOGGED_OUT });
      }
    }
  },
}));

export const selectIsAuthenticated = (state: AuthState): boolean => state.isAuthenticated;
export const selectCurrentUser = (state: AuthState): UserSummary | null => state.user;
export const selectAuthToken = (state: AuthState): string | null => state.token;

export function getAuthToken(): string | null {
  return useAuthStore.getState().token;
}
