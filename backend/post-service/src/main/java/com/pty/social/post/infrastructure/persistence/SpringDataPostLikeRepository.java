package com.pty.social.post.infrastructure.persistence;

import com.pty.social.post.domain.model.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

interface SpringDataPostLikeRepository extends JpaRepository<PostLike, PostLike.PostLikeId> {
    @Modifying
    @Query(value = """
            INSERT INTO post_likes (post_id, user_id, liked_at)
            VALUES (:postId, :userId, NOW())
            ON CONFLICT (post_id, user_id) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("postId") UUID postId, @Param("userId") UUID userId);

    @Modifying
    @Query(value = "DELETE FROM post_likes WHERE post_id = :postId AND user_id = :userId", nativeQuery = true)
    int deleteLike(@Param("postId") UUID postId, @Param("userId") UUID userId);

    @Query(value = "SELECT COUNT(*) FROM post_likes WHERE post_id = :postId", nativeQuery = true)
    int countLikes(@Param("postId") UUID postId);

    @Query(value = "SELECT COUNT(*) FROM post_likes WHERE post_id = :postId AND user_id = :userId", nativeQuery = true)
    int existsLike(@Param("postId") UUID postId, @Param("userId") UUID userId);

    @Query(value = "SELECT post_id FROM post_likes WHERE user_id = :userId AND post_id IN (:postIds)", nativeQuery = true)
    List<UUID> findLikedPostIds(@Param("userId") UUID userId, @Param("postIds") Collection<UUID> postIds);
}
