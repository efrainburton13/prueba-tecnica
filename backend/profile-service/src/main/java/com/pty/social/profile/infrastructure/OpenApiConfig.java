package com.pty.social.profile.infrastructure;

import com.pty.social.common.web.openapi.OpenApiCustomizer;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI profileServiceOpenApi(@Value("${app.public-base-url:http://localhost:8080}") String publicBaseUrl) {
        return OpenApiCustomizer.base(
                "PTY — profile-service",
                "Perfil del usuario: nombres, apellidos, fecha de nacimiento y alias. La edad se deriva en el dominio.",
                "1.0.0",
                publicBaseUrl);
    }
}
