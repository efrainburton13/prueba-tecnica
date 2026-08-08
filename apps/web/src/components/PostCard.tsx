import { useLikePost, type Post } from '@pty/core';

import { formatAbsoluteDateTime, formatRelativeTime } from '../lib/format';
import { LikeButton } from './LikeButton';

export interface PostCardProps {
  post: Post;
  now?: number;
  isNew?: boolean;
}

function initialsOf(value: string): string {
  const cleaned = value.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (cleaned.length === 0) {
    return '?';
  }
  const parts = cleaned.split(/\s+/);
  const first = parts[0] ?? '';
  const second = parts.length > 1 ? (parts[1] ?? '') : '';
  return (first.slice(0, 1) + second.slice(0, 1)).toUpperCase();
}

export function PostCard({ post, now, isNew = false }: PostCardProps): JSX.Element {
  const toggleLike = useLikePost();

  return (
    <article
      className={isNew ? 'card post post--new' : 'card post'}
      data-new={isNew ? 'true' : undefined}
      aria-labelledby={`post-author-${post.id}`}
    >
      <header className="post__header">
        <span className="avatar" aria-hidden="true">
          {initialsOf(post.authorAlias)}
        </span>
        <div className="post__identity">
          <span className="post__alias" id={`post-author-${post.id}`}>
            {post.authorAlias}
          </span>
          <span className="post__username">@{post.authorUsername}</span>
        </div>
        <time className="post__time" dateTime={post.publishedAt} title={formatAbsoluteDateTime(post.publishedAt)}>
          {formatRelativeTime(post.publishedAt, now)}
        </time>
      </header>

      <p className="post__message">{post.message}</p>

      <footer className="post__footer">
        <LikeButton
          likeCount={post.likeCount}
          likedByMe={post.likedByMe}
          pending={toggleLike.isPending}
          onToggle={(liked) => toggleLike.mutate({ postId: post.id, liked })}
        />
      </footer>
    </article>
  );
}
