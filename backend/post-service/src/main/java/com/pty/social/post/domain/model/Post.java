package com.pty.social.post.domain.model;

import com.pty.social.common.error.DomainException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "posts")
public class Post {
    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "message", nullable = false, length = PostMessage.MAX_LENGTH)
    private String message;

    @Column(name = "author_id", nullable = false, updatable = false)
    private UUID authorId;

    @Column(name = "author_username", nullable = false, length = 30)
    private String authorUsername;

    @Column(name = "author_alias", nullable = false, length = 30)
    private String authorAlias;

    @Column(name = "published_at", nullable = false, updatable = false)
    private Instant publishedAt;

    @Column(name = "like_count", nullable = false)
    private int likeCount;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    protected Post() {  }

    private Post(UUID id, PostMessage message, AuthorSnapshot author, Instant publishedAt) {
        this.id = id;
        this.message = message.value();
        this.authorId = author.id();
        this.authorUsername = author.username();
        this.authorAlias = author.alias();
        this.publishedAt = publishedAt;
        this.likeCount = 0;
    }

    public static Post publish(AuthorSnapshot author, PostMessage message) {
        return new Post(UUID.randomUUID(), message, author, Instant.now());
    }

    public void refreshLikeCount(int newCount) {
        if (newCount < 0) {
            throw DomainException.businessRule("El contador de likes no puede ser negativo");
        }
        this.likeCount = newCount;
    }

    public boolean isAuthoredBy(UUID userId) {
        return this.authorId.equals(userId);
    }

    public UUID id() { return id; }
    public String message() { return message; }
    public UUID authorId() { return authorId; }
    public String authorUsername() { return authorUsername; }
    public String authorAlias() { return authorAlias; }
    public Instant publishedAt() { return publishedAt; }
    public int likeCount() { return likeCount; }
}
