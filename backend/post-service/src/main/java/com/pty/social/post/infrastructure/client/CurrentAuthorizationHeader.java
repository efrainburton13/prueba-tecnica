package com.pty.social.post.infrastructure.client;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

final class CurrentAuthorizationHeader {
    private CurrentAuthorizationHeader() { }

    static String value() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)) {
            return null;
        }
        HttpServletRequest request = attributes.getRequest();
        String header = request.getHeader("Authorization");
        return (header == null || header.isBlank()) ? null : header;
    }
}
