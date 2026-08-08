package com.pty.social.gateway.docs;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.Map;

@RestController
public class OpenApiAggregationController {

    private static final Duration TIMEOUT = Duration.ofSeconds(5);

    private final WebClient webClient;
    private final Map<String, String> documentUris;

    public OpenApiAggregationController(
            WebClient.Builder webClientBuilder,
            @Value("${AUTH_SERVICE_URI:http://localhost:8081}") String authUri,
            @Value("${PROFILE_SERVICE_URI:http://localhost:8082}") String profileUri,
            @Value("${POST_SERVICE_URI:http://localhost:8083}") String postUri) {

        this.webClient = webClientBuilder.build();
        this.documentUris = Map.of(
                "auth", authUri + "/v3/api-docs",
                "profile", profileUri + "/v3/api-docs",
                "post", postUri + "/v3/api-docs");
    }

    @GetMapping(value = "/api-docs/{service}", produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<ResponseEntity<String>> document(@PathVariable String service) {
        String uri = documentUris.get(service);
        if (uri == null) {
            return Mono.just(ResponseEntity.notFound().build());
        }
        return webClient.get()
                .uri(uri)
                .retrieve()
                .bodyToMono(String.class)
                .timeout(TIMEOUT)
                .map(ResponseEntity::ok)
                .onErrorResume(error -> Mono.just(ResponseEntity.status(503)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"error\":\"El servicio " + service + " no está disponible\"}")));
    }
}
