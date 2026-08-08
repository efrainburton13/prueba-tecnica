package com.pty.social.auth.domain.model;

import com.pty.social.common.error.DomainException;

import java.util.regex.Pattern;

public record Username(String value) {
    private static final Pattern FORMAT = Pattern.compile("^[a-z0-9]([a-z0-9._-]{1,28})[a-z0-9]$");

    public Username {
        if (value == null) throw DomainException.validation("El nombre de usuario es obligatorio");
        value = value.trim().toLowerCase();
        if (!FORMAT.matcher(value).matches()) {
            throw DomainException.validation(
                    "El nombre de usuario debe tener entre 3 y 30 caracteres y sólo letras, números, punto, guion o guion bajo");
        }
    }

    @Override
    public String toString() { return value; }
}
