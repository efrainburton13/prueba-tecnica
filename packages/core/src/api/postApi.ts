import { likeResultSchema, postPageSchema, postSchema } from '../domain/schemas';
import type { CreatePostInput, LikeResult, ListPostsParams, Page, Post } from '../domain/types';
import { request } from './httpClient';

export const DEFAULT_PAGE_SIZE = 20;

export function listPosts(params: ListPostsParams = {}, signal?: AbortSignal): Promise<Page<Post>> {
  return request('/api/posts', {
    schema: postPageSchema,
    query: {
      page: params.page ?? 0,
      size: params.size ?? DEFAULT_PAGE_SIZE,
      scope: params.scope ?? 'all',
    },
    signal,
  });
}

export function createPost(input: CreatePostInput, signal?: AbortSignal): Promise<Post> {
  return request('/api/posts', { method: 'POST', body: input, schema: postSchema, signal });
}

export function getPost(id: string, signal?: AbortSignal): Promise<Post> {
  return request(`/api/posts/${encodeURIComponent(id)}`, { schema: postSchema, signal });
}

export function likePost(id: string, signal?: AbortSignal): Promise<LikeResult> {
  return request(`/api/posts/${encodeURIComponent(id)}/likes`, {
    method: 'POST',
    schema: likeResultSchema,
    signal,
  });
}

export function unlikePost(id: string, signal?: AbortSignal): Promise<LikeResult> {
  return request(`/api/posts/${encodeURIComponent(id)}/likes`, {
    method: 'DELETE',
    schema: likeResultSchema,
    signal,
  });
}

export const postApi = { listPosts, createPost, getPost, likePost, unlikePost } as const;
