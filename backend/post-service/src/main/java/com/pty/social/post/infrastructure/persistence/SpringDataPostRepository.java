package com.pty.social.post.infrastructure.persistence;

import com.pty.social.post.domain.model.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

interface SpringDataPostRepository extends JpaRepository<Post, UUID> {
    Page<Post> findByAuthorIdNot(UUID authorId, Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
            UPDATE posts
               SET like_count = (SELECT COUNT(*) FROM post_likes WHERE post_id = :postId),
                   version    = version + 1
             WHERE id = :postId
            """, nativeQuery = true)
    void recalculateLikeCount(@Param("postId") UUID postId);

    @Query(value = "SELECT like_count FROM posts WHERE id = :postId", nativeQuery = true)
    Integer readLikeCount(@Param("postId") UUID postId);
}
