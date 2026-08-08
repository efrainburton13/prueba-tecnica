import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { createPost } from '../api/postApi';
import type { ApiError } from '../domain/errors';
import type { CreatePostInput, Post } from '../domain/types';
import { feedKeys, prependPostToPages, type FeedData } from './usePublications';

export function useCreatePost(): UseMutationResult<Post, ApiError, CreatePostInput> {
  const queryClient = useQueryClient();

  return useMutation<Post, ApiError, CreatePostInput>({
    mutationFn: (input) => createPost(input),
    onSuccess: (post) => {
      queryClient.setQueryData(['post', post.id], post);
      queryClient.setQueriesData<FeedData>({ queryKey: feedKeys.all }, (old) => {
        if (!old) {
          return old;
        }
        const pages = prependPostToPages(old.pages, post);
        return pages === old.pages ? old : { ...old, pages };
      });
    },
  });
}
