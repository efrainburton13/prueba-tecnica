package com.pty.social.profile.domain.model;

import com.pty.social.common.error.DomainException;

import java.util.regex.Pattern;

public record Alias(String value) {
    private static final Pattern FORMAT = Pattern.compile("^[a-z0-9._-]{3,20}$");

    public Alias {
        if (value == null) throw DomainException.validation("El alias es obligatorio");
        value = value.trim().toLowerCase();
        if (!FORMAT.matcher(value).matches()) {
            throw DomainException.validation(
                    "El alias debe tener entre 3 y 20 caracteres y sólo letras minúsculas, números, punto, guion o guion bajo");
        }
    }

    @Override
    public String toString() { return value; }
}
