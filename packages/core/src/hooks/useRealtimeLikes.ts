import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { realtimeClient } from '../api/realtimeClient';
import type { LikeChangedEvent, Page, Post, RealtimeStatus } from '../domain/types';
import { useAuthStore } from '../store/authStore';
import { mergeRealtimeLike, useFeedStore, type LikeOverride } from '../store/feedStore';
import { feedKeys, prependPostToPages, updatePostInPages, type FeedData } from './usePublications';

export interface ApplyLikeChangeOptions {
  currentUserId?: string | null;

  previous?: LikeOverride | undefined;
}

export function applyLikeChangeToFeed(
  pages: Page<Post>[],
  event: LikeChangedEvent,
  options: ApplyLikeChangeOptions = {},
): Page<Post>[] {
  const merged = mergeRealtimeLike(options.previous, event, options.currentUserId);
  if (options.previous && merged === options.previous) {
    return pages;
  }
  return updatePostInPages(pages, event.postId, (post) =>
    post.likeCount === merged.likeCount && post.likedByMe === merged.likedByMe
      ? post
      : { ...post, likeCount: merged.likeCount, likedByMe: merged.likedByMe },
  );
}

export interface UseRealtimeLikesResult {
  status: RealtimeStatus;
}

export function useRealtimeLikes(options: { enabled?: boolean } = {}): UseRealtimeLikesResult {
  const enabled = options.enabled ?? true;
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);
  const [status, setStatus] = useState<RealtimeStatus>(() => realtimeClient.getStatus());

  useEffect(() => {
    if (!enabled || !token) {
      void realtimeClient.disconnect();
      setStatus(realtimeClient.getStatus());
      return;
    }

    const unsubscribeStatus = realtimeClient.onStatusChange(setStatus);

    const unsubscribeLikes = realtimeClient.subscribeLikes((event: LikeChangedEvent) => {
      const feedStore = useFeedStore.getState();
      const previous = feedStore.getOverride(event.postId);

      queryClient.setQueriesData<FeedData>({ queryKey: feedKeys.all }, (old) => {
        if (!old) {
          return old;
        }
        const pages = applyLikeChangeToFeed(old.pages, event, { currentUserId, previous });
        return pages === old.pages ? old : { ...old, pages };
      });

      queryClient.setQueryData<Post>(['post', event.postId], (post) => {
        if (!post) {
          return post;
        }
        const merged = mergeRealtimeLike(previous, event, currentUserId);
        return { ...post, likeCount: merged.likeCount, likedByMe: merged.likedByMe };
      });

      feedStore.applyRealtimeLike(event, currentUserId);
    });

    const unsubscribePosts = realtimeClient.subscribePosts((event) => {
      const post = event.post;

      if (!post || post.authorId === currentUserId) {
        return;
      }
      queryClient.setQueriesData<FeedData>({ queryKey: feedKeys.all }, (old) => {
        if (!old) {
          return old;
        }
        const pages = prependPostToPages(old.pages, post);
        return pages === old.pages ? old : { ...old, pages };
      });
    });

    realtimeClient.connect(token);
    setStatus(realtimeClient.getStatus());

    return () => {
      unsubscribeLikes();
      unsubscribePosts();
      unsubscribeStatus();
    };
  }, [enabled, token, currentUserId, queryClient]);

  return { status };
}
