import { useInfiniteQuery, type InfiniteData, type UseInfiniteQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_SIZE, listPosts } from '../api/postApi';
import type { FeedScope, ListPostsParams, Page, Post } from '../domain/types';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';

export type FeedData = InfiniteData<Page<Post>, number>;

export const feedKeys = {
  all: ['feed'] as const,
  list: (scope: FeedScope, size: number) => ['feed', 'list', { scope, size }] as const,
};

export function updatePostInPages(pages: Page<Post>[], postId: string, updater: (post: Post) => Post): Page<Post>[] {
  let changed = false;
  const next = pages.map((page) => {
    let pageChanged = false;
    const content = page.content.map((post) => {
      if (post.id !== postId) {
        return post;
      }
      const updated = updater(post);
      if (updated !== post) {
        pageChanged = true;
      }
      return updated;
    });
    if (!pageChanged) {
      return page;
    }
    changed = true;
    return { ...page, content };
  });

  return changed ? next : pages;
}

export function prependPostToPages(pages: Page<Post>[], post: Post): Page<Post>[] {
  if (pages.length === 0) {
    return pages;
  }
  const alreadyPresent = pages.some((page) => page.content.some((existing) => existing.id === post.id));
  if (alreadyPresent) {
    return pages;
  }
  const [first, ...rest] = pages;
  if (!first) {
    return pages;
  }
  return [
    { ...first, content: [post, ...first.content], totalElements: first.totalElements + 1 },
    ...rest,
  ];
}

export function usePublications(params: ListPostsParams = {}): UseInfiniteQueryResult<FeedData, Error> {
  const scope: FeedScope = params.scope ?? 'all';
  const size = params.size ?? DEFAULT_PAGE_SIZE;
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return useInfiniteQuery({
    queryKey: feedKeys.list(scope, size),

    queryFn: ({ pageParam, signal }) => listPosts({ page: pageParam, size, scope }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : lastPage.page + 1),

    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}
