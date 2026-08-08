package com.pty.social.post.infrastructure.realtime;

import com.pty.social.post.domain.model.Post;
import com.pty.social.post.domain.port.RealtimeNotifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class StompRealtimeNotifier implements RealtimeNotifier {
    private static final Logger log = LoggerFactory.getLogger(StompRealtimeNotifier.class);

    private final SimpMessagingTemplate messaging;

    public StompRealtimeNotifier(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    @Override
    public void likeChanged(UUID postId, int likeCount, UUID actorId, boolean liked) {
        messaging.convertAndSend(RealtimeMessages.TOPIC_LIKES,
                RealtimeMessages.LikeChanged.of(postId, likeCount, actorId, liked));
        log.debug("Difundido LIKE_CHANGED post={} count={}", postId, likeCount);
    }

    @Override
    public void postCreated(Post post) {
        var payload = new RealtimeMessages.PostPayload(post.id(), post.message(), post.authorId(),
                post.authorUsername(), post.authorAlias(), post.publishedAt(), post.likeCount(), false);
        messaging.convertAndSend(RealtimeMessages.TOPIC_POSTS, RealtimeMessages.PostCreated.of(payload));
    }
}
