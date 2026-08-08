package com.pty.social.post.domain.model;

import com.pty.social.common.error.DomainException;

import java.util.UUID;

public record AuthorSnapshot(UUID id, String username, String alias) {
    public AuthorSnapshot {
        if (id == null) throw DomainException.validation("El autor es obligatorio");
        if (username == null || username.isBlank()) throw DomainException.validation("El username del autor es obligatorio");

        alias = (alias == null || alias.isBlank()) ? username : alias;
    }
}
