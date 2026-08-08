package com.pty.social.post.domain.port;

import java.util.Collection;
import java.util.Set;
import java.util.UUID;

public interface PostLikeRepository {
    boolean like(UUID postId, UUID userId);

    boolean unlike(UUID postId, UUID userId);

    int countByPostId(UUID postId);

    boolean exists(UUID postId, UUID userId);

    Set<UUID> findLikedPostIds(UUID userId, Collection<UUID> postIds);
}
