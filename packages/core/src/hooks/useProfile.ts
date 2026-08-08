import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { getMyProfile, getProfile } from '../api/profileApi';
import type { ApiError } from '../domain/errors';
import type { Profile } from '../domain/types';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';

export const profileKeys = {
  all: ['profile'] as const,
  me: () => ['profile', 'me'] as const,
  byId: (userId: string) => ['profile', 'byId', userId] as const,
};

export function useMyProfile(): UseQueryResult<Profile, ApiError> {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return useQuery<Profile, ApiError>({
    queryKey: profileKeys.me(),
    queryFn: ({ signal }) => getMyProfile(signal),
    enabled: isAuthenticated,

    staleTime: 5 * 60_000,
  });
}

export function useProfile(userId: string | undefined): UseQueryResult<Profile, ApiError> {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return useQuery<Profile, ApiError>({
    queryKey: profileKeys.byId(userId ?? ''),
    queryFn: ({ signal }) => getProfile(userId as string, signal),
    enabled: isAuthenticated && Boolean(userId),
    staleTime: 5 * 60_000,

    retry: (failureCount, error) => error.status !== 404 && failureCount < 2,
  });
}
