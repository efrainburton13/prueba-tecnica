package com.pty.social.post.infrastructure.persistence;

import com.pty.social.post.domain.model.Post;
import com.pty.social.post.domain.port.PostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class JpaPostRepository implements PostRepository {
    private final SpringDataPostRepository delegate;

    JpaPostRepository(SpringDataPostRepository delegate) {
        this.delegate = delegate;
    }

    @Override
    public Post save(Post post) {
        return delegate.save(post);
    }

    @Override
    public Optional<Post> findById(UUID id) {
        return delegate.findById(id);
    }

    @Override
    public Page<Post> findFeed(UUID excludeAuthorId, Pageable pageable) {
        return excludeAuthorId == null
                ? delegate.findAll(pageable)
                : delegate.findByAuthorIdNot(excludeAuthorId, pageable);
    }

    @Override
    public int synchronizeLikeCount(UUID postId) {
        delegate.recalculateLikeCount(postId);
        Integer count = delegate.readLikeCount(postId);
        return count == null ? 0 : count;
    }
}
