package com.pty.social.post.domain.port;

import com.pty.social.post.domain.model.AuthorSnapshot;

import java.util.UUID;

public interface AuthorDirectory {
    AuthorSnapshot resolve(UUID userId, String usernameFromToken);
}
