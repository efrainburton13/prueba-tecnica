package com.pty.social.common.error;

import java.net.URI;

public enum ErrorType {
    VALIDATION("validation", "Solicitud inválida", 400),
    INVALID_CREDENTIALS("invalid-credentials", "Credenciales inválidas", 401),
    UNAUTHENTICATED("unauthenticated", "Autenticación requerida", 401),
    FORBIDDEN("forbidden", "Acceso denegado", 403),
    NOT_FOUND("not-found", "Recurso no encontrado", 404),
    CONFLICT("conflict", "Conflicto de estado", 409),
    BUSINESS_RULE("business-rule", "Regla de negocio violada", 422),
    UPSTREAM_UNAVAILABLE("upstream-unavailable", "Dependencia no disponible", 503),
    INTERNAL("internal", "Error interno", 500);

    private static final String BASE = "https://pty.social/errors/";

    private final String slug;
    private final String title;
    private final int status;

    ErrorType(String slug, String title, int status) {
        this.slug = slug;
        this.title = title;
        this.status = status;
    }

    public URI uri() { return URI.create(BASE + slug); }
    public String title() { return title; }
    public int status() { return status; }
    public String slug() { return slug; }
}
