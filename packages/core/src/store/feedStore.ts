import { create } from 'zustand';

import type { LikeChangedEvent } from '../domain/types';

export type LikeOverrideSource = 'optimistic' | 'realtime';

export interface LikeOverride {
  likeCount: number;
  likedByMe: boolean;

  at: number;
  source: LikeOverrideSource;
}

export interface FeedState {
  likeOverrides: Record<string, LikeOverride>;
  applyOptimisticLike(postId: string, next: { likeCount: number; likedByMe: boolean }, at?: number): void;
  applyRealtimeLike(event: LikeChangedEvent, currentUserId?: string | null): void;
  clearOverride(postId: string): void;
  getOverride(postId: string): LikeOverride | undefined;
  reset(): void;
}

export function resolveLikeOverride(previous: LikeOverride | undefined, incoming: LikeOverride): LikeOverride {
  if (!previous) {
    return incoming;
  }
  if (incoming.at > previous.at) {
    return incoming;
  }
  if (incoming.at === previous.at && incoming.source === 'realtime' && previous.source === 'optimistic') {
    return incoming;
  }
  return previous;
}

export function mergeRealtimeLike(
  previous: LikeOverride | undefined,
  event: LikeChangedEvent,
  currentUserId?: string | null,
): LikeOverride {
  const isOwnAction = Boolean(currentUserId) && event.actorId === currentUserId;
  const timestamp = Date.parse(event.at);
  const incoming: LikeOverride = {
    likeCount: event.likeCount,
    likedByMe: isOwnAction ? event.liked : (previous?.likedByMe ?? false),

    at: Number.isNaN(timestamp) ? Date.now() : timestamp,
    source: 'realtime',
  };
  return resolveLikeOverride(previous, incoming);
}

export const useFeedStore = create<FeedState>()((set, get) => ({
  likeOverrides: {},

  applyOptimisticLike(postId, next, at = Date.now()) {
    set((state) => {
      const incoming: LikeOverride = { ...next, at, source: 'optimistic' };
      return {
        likeOverrides: {
          ...state.likeOverrides,
          [postId]: resolveLikeOverride(state.likeOverrides[postId], incoming),
        },
      };
    });
  },

  applyRealtimeLike(event, currentUserId) {
    set((state) => ({
      likeOverrides: {
        ...state.likeOverrides,
        [event.postId]: mergeRealtimeLike(state.likeOverrides[event.postId], event, currentUserId),
      },
    }));
  },

  clearOverride(postId) {
    set((state) => {
      if (!(postId in state.likeOverrides)) {
        return state;
      }
      const { [postId]: _removed, ...rest } = state.likeOverrides;
      return { likeOverrides: rest };
    });
  },

  getOverride(postId) {
    return get().likeOverrides[postId];
  },

  reset() {
    set({ likeOverrides: {} });
  },
}));

export const selectLikeOverride =
  (postId: string) =>
  (state: FeedState): LikeOverride | undefined =>
    state.likeOverrides[postId];
