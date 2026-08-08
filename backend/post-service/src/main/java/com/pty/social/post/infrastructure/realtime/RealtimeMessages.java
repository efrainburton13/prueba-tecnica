package com.pty.social.post.infrastructure.realtime;

import java.time.Instant;
import java.util.UUID;

public final class RealtimeMessages {
    private RealtimeMessages() { }

    public static final String TOPIC_LIKES = "/topic/posts.likes";
    public static final String TOPIC_POSTS = "/topic/posts";

    public record LikeChanged(String type, UUID postId, int likeCount, UUID actorId, boolean liked, Instant at) {
        public static LikeChanged of(UUID postId, int likeCount, UUID actorId, boolean liked) {
            return new LikeChanged("LIKE_CHANGED", postId, likeCount, actorId, liked, Instant.now());
        }
    }

    public record PostCreated(String type, PostPayload post, Instant at) {
        public static PostCreated of(PostPayload post) {
            return new PostCreated("POST_CREATED", post, Instant.now());
        }
    }

    public record PostPayload(UUID id, String message, UUID authorId, String authorUsername, String authorAlias,
                              Instant publishedAt, int likeCount, boolean likedByMe) { }
}
