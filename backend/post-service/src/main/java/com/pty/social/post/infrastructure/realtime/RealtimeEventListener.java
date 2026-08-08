package com.pty.social.post.infrastructure.realtime;

import com.pty.social.post.application.PostService.LikeChangedEvent;
import com.pty.social.post.application.PostService.PostPublishedEvent;
import com.pty.social.post.domain.port.RealtimeNotifier;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class RealtimeEventListener {
    private final RealtimeNotifier notifier;

    public RealtimeEventListener(RealtimeNotifier notifier) {
        this.notifier = notifier;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onLikeChanged(LikeChangedEvent event) {
        notifier.likeChanged(event.postId(), event.likeCount(), event.actorId(), event.liked());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPostPublished(PostPublishedEvent event) {
        notifier.postCreated(event.post());
    }
}
