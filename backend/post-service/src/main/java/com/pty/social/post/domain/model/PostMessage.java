package com.pty.social.post.domain.model;

import com.pty.social.common.error.DomainException;

public record PostMessage(String value) {
    public static final int MAX_LENGTH = 500;

    public PostMessage {
        if (value == null || value.isBlank()) {
            throw DomainException.validation("El mensaje de la publicación no puede estar vacío");
        }
        value = value.strip();
        if (value.length() > MAX_LENGTH) {
            throw DomainException.validation("El mensaje no puede superar " + MAX_LENGTH + " caracteres");
        }
    }

    @Override
    public String toString() { return value; }
}
