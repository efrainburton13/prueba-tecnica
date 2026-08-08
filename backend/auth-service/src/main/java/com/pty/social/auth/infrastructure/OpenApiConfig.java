package com.pty.social.auth.infrastructure;

import com.pty.social.common.web.openapi.OpenApiCustomizer;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI authServiceOpenApi(@Value("${app.public-base-url:http://localhost:8080}") String publicBaseUrl) {
        return OpenApiCustomizer.base(
                "PTY — auth-service",
                "Identidad y credenciales. Emite los access token JWT que consumen el resto de servicios.",
                "1.0.0",
                publicBaseUrl);
    }
}
