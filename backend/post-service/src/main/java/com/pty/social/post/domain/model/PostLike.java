package com.pty.social.post.domain.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "post_likes")
public class PostLike {
    @EmbeddedId
    private PostLikeId id;

    @Column(name = "liked_at", nullable = false, updatable = false)
    private Instant likedAt;

    protected PostLike() {  }

    public PostLike(UUID postId, UUID userId) {
        this.id = new PostLikeId(postId, userId);
        this.likedAt = Instant.now();
    }

    public UUID postId() { return id.getPostId(); }
    public UUID userId() { return id.getUserId(); }
    public Instant likedAt() { return likedAt; }

    @Embeddable
    public static class PostLikeId implements Serializable {
        @Column(name = "post_id", nullable = false)
        private UUID postId;

        @Column(name = "user_id", nullable = false)
        private UUID userId;

        protected PostLikeId() { }

        PostLikeId(UUID postId, UUID userId) {
            this.postId = postId;
            this.userId = userId;
        }

        public UUID getPostId() { return postId; }
        public UUID getUserId() { return userId; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof PostLikeId other)) return false;
            return Objects.equals(postId, other.postId) && Objects.equals(userId, other.userId);
        }

        @Override
        public int hashCode() { return Objects.hash(postId, userId); }
    }
}
