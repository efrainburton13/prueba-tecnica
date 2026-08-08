package com.pty.social.post.domain.port;

import com.pty.social.post.domain.model.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface PostRepository {
    Post save(Post post);

    Optional<Post> findById(UUID id);

    Page<Post> findFeed(UUID excludeAuthorId, Pageable pageable);

    int synchronizeLikeCount(UUID postId);
}
