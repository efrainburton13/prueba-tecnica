package com.pty.social.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "gateway")
public class GatewayPathProperties {
    private List<String> publicPaths = List.of(
            "/",
            "/api/auth/login",
            "/health",
            "/info",
            "/prometheus",
            "/metrics/**",
            "/docs/**",
            "/v3/api-docs/**",
            "/api-docs/**",
            "/swagger-ui/**",
            "/webjars/**");

    public List<String> getPublicPaths() { return publicPaths; }
    public void setPublicPaths(List<String> publicPaths) { this.publicPaths = publicPaths; }
}
