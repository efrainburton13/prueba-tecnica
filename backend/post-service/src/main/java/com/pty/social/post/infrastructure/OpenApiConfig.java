package com.pty.social.post.infrastructure;

import com.pty.social.common.web.openapi.OpenApiCustomizer;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI postServiceOpenApi(@Value("${app.public-base-url:http://localhost:8080}") String publicBaseUrl) {
        return OpenApiCustomizer.base(
                "PTY — post-service",
                """
                Publicaciones y likes. Los cambios de likes se difunden además por STOMP sobre
                WebSocket en ws://localhost:8080/ws, topic /topic/posts.likes (ver docs/CONTRACTS.md).
                """,
                "1.0.0",
                publicBaseUrl);
    }
}
