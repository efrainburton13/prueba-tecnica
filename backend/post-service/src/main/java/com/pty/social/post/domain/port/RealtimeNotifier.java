package com.pty.social.post.domain.port;

import com.pty.social.post.domain.model.Post;

import java.util.UUID;

public interface RealtimeNotifier {
    void likeChanged(UUID postId, int likeCount, UUID actorId, boolean liked);

    void postCreated(Post post);
}
