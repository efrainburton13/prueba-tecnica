import { createMemoryTokenStorage, type TokenStorage } from '@pty/core';
import * as SecureStore from 'expo-secure-store';

export const TOKEN_KEY = 'pty.social.accessToken';

export interface SecureStoreLike {
  isAvailableAsync(): Promise<boolean>;
  getItemAsync(key: string, options?: SecureStore.SecureStoreOptions): Promise<string | null>;
  setItemAsync(key: string, value: string, options?: SecureStore.SecureStoreOptions): Promise<void>;
  deleteItemAsync(key: string, options?: SecureStore.SecureStoreOptions): Promise<void>;
}

const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

export function createSecureTokenStorage(store: SecureStoreLike = SecureStore): TokenStorage {
  const fallback = createMemoryTokenStorage();

  let availability: Promise<boolean> | null = null;

  const isAvailable = (): Promise<boolean> => {
    availability ??= store.isAvailableAsync().catch(() => false);
    return availability;
  };

  return {
    async get(): Promise<string | null> {
      if (!(await isAvailable())) {
        return fallback.get();
      }
      try {
        const stored = await store.getItemAsync(TOKEN_KEY, STORE_OPTIONS);
        return stored ?? (await fallback.get());
      } catch {
        return fallback.get();
      }
    },

    async set(token: string): Promise<void> {
      if (!(await isAvailable())) {
        await fallback.set(token);
        return;
      }
      try {
        await store.setItemAsync(TOKEN_KEY, token, STORE_OPTIONS);
      } catch {
        await fallback.set(token);
      }
    },

    async clear(): Promise<void> {
      await fallback.clear();
      if (!(await isAvailable())) {
        return;
      }
      try {
        await store.deleteItemAsync(TOKEN_KEY, STORE_OPTIONS);
      } catch {
        return;
      }
    },
  };
}

export const secureTokenStorage: TokenStorage = createSecureTokenStorage();
