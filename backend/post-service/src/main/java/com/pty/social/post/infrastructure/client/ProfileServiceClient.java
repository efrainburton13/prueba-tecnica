package com.pty.social.post.infrastructure.client;

import com.pty.social.post.domain.model.AuthorSnapshot;
import com.pty.social.post.domain.port.AuthorDirectory;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.UUID;

@Component
public class ProfileServiceClient implements AuthorDirectory {
    private static final Logger log = LoggerFactory.getLogger(ProfileServiceClient.class);

    private final RestClient restClient;
    private final Counter degradedCounter;

    public ProfileServiceClient(@Value("${clients.profile-service.base-url:http://localhost:8082}") String baseUrl,
                                @Value("${clients.profile-service.timeout-ms:800}") long timeoutMs,
                                MeterRegistry meterRegistry) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(timeoutMs));
        factory.setReadTimeout(Duration.ofMillis(timeoutMs));

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .requestInitializer(request -> {
                    String authorization = CurrentAuthorizationHeader.value();
                    if (authorization != null) {
                        request.getHeaders().set("Authorization", authorization);
                    }
                })
                .build();

        this.degradedCounter = Counter.builder("social.author_directory.degraded")
                .description("Resoluciones de autor que cayeron al username por indisponibilidad de profile-service")
                .register(meterRegistry);
    }

    @Override
    public AuthorSnapshot resolve(UUID userId, String usernameFromToken) {
        try {
            ProfilePayload payload = restClient.get()
                    .uri("/api/profiles/{userId}", userId)
                    .retrieve()
                    .body(ProfilePayload.class);

            if (payload == null || payload.alias() == null || payload.alias().isBlank()) {
                return degrade(userId, usernameFromToken, "respuesta sin alias");
            }
            return new AuthorSnapshot(userId, usernameFromToken, payload.alias());
        } catch (Exception e) {
            return degrade(userId, usernameFromToken, e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    private AuthorSnapshot degrade(UUID userId, String usernameFromToken, String reason) {
        degradedCounter.increment();
        log.warn("No se pudo resolver el perfil de {}; se usa el username del token. Motivo: {}", userId, reason);
        return new AuthorSnapshot(userId, usernameFromToken, usernameFromToken);
    }

    record ProfilePayload(String userId, String username, String alias) { }
}
