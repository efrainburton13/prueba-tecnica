import { profileSchema } from '../domain/schemas';
import type { Profile } from '../domain/types';
import { request } from './httpClient';

export function getMyProfile(signal?: AbortSignal): Promise<Profile> {
  return request('/api/profiles/me', { schema: profileSchema, signal });
}

export function getProfile(userId: string, signal?: AbortSignal): Promise<Profile> {
  return request(`/api/profiles/${encodeURIComponent(userId)}`, { schema: profileSchema, signal });
}

export const profileApi = { getMyProfile, getProfile } as const;
