package com.pty.social.common.security;

import java.util.UUID;

public record AuthenticatedUser(UUID id, String username, String tokenId) {
    public AuthenticatedUser {
        if (id == null) throw new IllegalArgumentException("id requerido");
        if (username == null || username.isBlank()) throw new IllegalArgumentException("username requerido");
    }
}
