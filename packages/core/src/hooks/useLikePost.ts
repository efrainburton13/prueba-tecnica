import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { likePost, unlikePost } from '../api/postApi';
import type { ApiError } from '../domain/errors';
import type { LikeChangedEvent, LikeResult, Page, Post } from '../domain/types';
import { useAuthStore } from '../store/authStore';
import { useFeedStore } from '../store/feedStore';
import { feedKeys, updatePostInPages, type FeedData } from './usePublications';

export interface ToggleLikeVars {
  postId: string;

  liked: boolean;
}

export function applyOptimisticLikeToFeed(pages: Page<Post>[], postId: string, liked: boolean): Page<Post>[] {
  return updatePostInPages(pages, postId, (post) => {
    if (post.likedByMe === liked) {
      return post;
    }
    return {
      ...post,
      likedByMe: liked,

      likeCount: Math.max(0, post.likeCount + (liked ? 1 : -1)),
    };
  });
}

export function applyLikeResultToFeed(pages: Page<Post>[], result: LikeResult): Page<Post>[] {
  return updatePostInPages(pages, result.postId, (post) =>
    post.likeCount === result.likeCount && post.likedByMe === result.likedByMe
      ? post
      : { ...post, likeCount: result.likeCount, likedByMe: result.likedByMe },
  );
}

export function useLikePost(): UseMutationResult<LikeResult, ApiError, ToggleLikeVars> {
  const queryClient = useQueryClient();

  return useMutation<LikeResult, ApiError, ToggleLikeVars, { snapshots: Array<[readonly unknown[], FeedData]> }>({
    mutationFn: ({ postId, liked }) => (liked ? likePost(postId) : unlikePost(postId)),

    onMutate: async ({ postId, liked }) => {
      await queryClient.cancelQueries({ queryKey: feedKeys.all });

      const snapshots = queryClient.getQueriesData<FeedData>({ queryKey: feedKeys.all }).flatMap(([key, data]) =>
        data ? ([[key, data]] as Array<[readonly unknown[], FeedData]>) : [],
      );

      queryClient.setQueriesData<FeedData>({ queryKey: feedKeys.all }, (old) =>
        old ? { ...old, pages: applyOptimisticLikeToFeed(old.pages, postId, liked) } : old,
      );

      const current = snapshots
        .flatMap(([, data]) => data.pages)
        .flatMap((page) => page.content)
        .find((post) => post.id === postId);
      if (current) {
        const delta = current.likedByMe === liked ? 0 : liked ? 1 : -1;
        useFeedStore.getState().applyOptimisticLike(postId, {
          likeCount: Math.max(0, current.likeCount + delta),
          likedByMe: liked,
        });
      }

      return { snapshots };
    },

    onError: (_error, { postId }, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));

      useFeedStore.getState().clearOverride(postId);
    },

    onSuccess: (result) => {
      queryClient.setQueriesData<FeedData>({ queryKey: feedKeys.all }, (old) =>
        old ? { ...old, pages: applyLikeResultToFeed(old.pages, result) } : old,
      );

      const currentUserId = useAuthStore.getState().user?.id ?? null;

      const confirmation: LikeChangedEvent = {
        type: 'LIKE_CHANGED',
        postId: result.postId,
        likeCount: result.likeCount,
        actorId: currentUserId ?? '',
        liked: result.likedByMe,
        at: new Date().toISOString(),
      };
      useFeedStore.getState().applyRealtimeLike(confirmation, currentUserId);
    },
  });
}
