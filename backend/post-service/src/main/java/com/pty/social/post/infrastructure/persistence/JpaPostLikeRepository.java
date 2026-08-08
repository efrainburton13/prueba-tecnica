package com.pty.social.post.infrastructure.persistence;

import com.pty.social.post.domain.port.PostLikeRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Repository
public class JpaPostLikeRepository implements PostLikeRepository {
    private final SpringDataPostLikeRepository delegate;

    JpaPostLikeRepository(SpringDataPostLikeRepository delegate) {
        this.delegate = delegate;
    }

    @Override
    public boolean like(UUID postId, UUID userId) {
        return delegate.insertIfAbsent(postId, userId) > 0;
    }

    @Override
    public boolean unlike(UUID postId, UUID userId) {
        return delegate.deleteLike(postId, userId) > 0;
    }

    @Override
    public int countByPostId(UUID postId) {
        return delegate.countLikes(postId);
    }

    @Override
    public boolean exists(UUID postId, UUID userId) {
        return delegate.existsLike(postId, userId) > 0;
    }

    @Override
    public Set<UUID> findLikedPostIds(UUID userId, Collection<UUID> postIds) {
        return new HashSet<>(delegate.findLikedPostIds(userId, postIds));
    }
}
