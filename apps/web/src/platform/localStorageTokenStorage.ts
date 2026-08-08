import type { TokenStorage } from '@pty/core';

export const TOKEN_STORAGE_KEY = 'pty.social.accessToken';

export function createLocalStorageTokenStorage(key: string = TOKEN_STORAGE_KEY): TokenStorage {
  let fallback: string | null = null;

  const storage = (): Storage | null => {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  };

  return {
    async get() {
      try {
        return storage()?.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    async set(token: string) {
      fallback = token;
      try {
        storage()?.setItem(key, token);
      } catch {
        fallback = token;
      }
    },
    async clear() {
      fallback = null;
      try {
        storage()?.removeItem(key);
      } catch {
        fallback = null;
      }
    },
  };
}
