import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import type { ApiError } from '../domain/errors';
import type { LoginInput } from '../domain/types';
import { useAuthStore } from '../store/authStore';
import { useFeedStore } from '../store/feedStore';

export function useLogin(): UseMutationResult<void, ApiError, LoginInput> {
  const queryClient = useQueryClient();
  const login = useAuthStore((state) => state.login);

  return useMutation<void, ApiError, LoginInput>({
    mutationFn: ({ username, password }) => login(username, password),
    onSuccess: () => {
      useFeedStore.getState().reset();
      queryClient.clear();
    },
  });
}

export function useLogout(): () => Promise<void> {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  return async () => {
    await logout();
    useFeedStore.getState().reset();
    queryClient.clear();
  };
}
