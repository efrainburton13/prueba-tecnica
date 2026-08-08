import { useEffect, useMemo, useRef, useState } from 'react';

import { usePublications, type Post } from '@pty/core';

import { CreatePostForm } from '../components/CreatePostForm';
import { ErrorBanner } from '../components/ErrorBanner';
import { PostCard } from '../components/PostCard';
import { Spinner } from '../components/Spinner';
import { FEED_ERROR_MESSAGE } from '../lib/errorMessage';

const NO_INCOMING: ReadonlySet<string> = new Set<string>();

function useIncomingPostIds(posts: Post[]): ReadonlySet<string> {
  const knownIds = useRef<Set<string> | null>(null);
  const [incoming, setIncoming] = useState<ReadonlySet<string>>(NO_INCOMING);

  useEffect(() => {
    const known = knownIds.current;
    if (known === null) {
      knownIds.current = new Set(posts.map((post) => post.id));
      return;
    }
    const fresh = posts.filter((post) => !known.has(post.id)).map((post) => post.id);
    posts.forEach((post) => known.add(post.id));
    if (fresh.length > 0) {
      setIncoming(new Set(fresh));
    }
  }, [posts]);

  return incoming;
}

export function FeedPage(): JSX.Element {
  const feed = usePublications();

  const posts = useMemo<Post[]>(
    () => (feed.data ? feed.data.pages.flatMap((page) => page.content) : []),
    [feed.data],
  );

  const incomingIds = useIncomingPostIds(posts);

  return (
    <div className="feed">
      <h1 className="visually-hidden">Inicio</h1>

      <CreatePostForm />

      {feed.error ? (
        <ErrorBanner error={feed.error} fallbackMessage={FEED_ERROR_MESSAGE} onRetry={() => void feed.refetch()} />
      ) : null}

      {feed.isPending ? <Spinner label="Cargando publicaciones…" /> : null}

      {!feed.isPending && !feed.error && posts.length === 0 ? (
        <p className="empty-state">Todavía no hay publicaciones.</p>
      ) : null}

      <ul className="feed__list">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} isNew={incomingIds.has(post.id)} />
          </li>
        ))}
      </ul>

      {feed.hasNextPage ? (
        <button
          type="button"
          className="button button--block"
          disabled={feed.isFetchingNextPage}
          onClick={() => void feed.fetchNextPage()}
        >
          {feed.isFetchingNextPage ? 'Cargando…' : 'Ver más publicaciones'}
        </button>
      ) : null}
    </div>
  );
}
