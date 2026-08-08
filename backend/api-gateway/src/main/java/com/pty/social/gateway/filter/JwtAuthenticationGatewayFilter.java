package com.pty.social.gateway.filter;

import com.pty.social.common.error.ErrorType;
import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.security.InvalidTokenException;
import com.pty.social.common.security.JwtTokenService;
import com.pty.social.gateway.config.GatewayPathProperties;
import com.pty.social.gateway.web.ProblemResponseWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.server.PathContainer;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;
import reactor.core.publisher.Mono;

import java.util.List;

@Component
public class JwtAuthenticationGatewayFilter implements GlobalFilter, Ordered {
    public static final String USER_ID_HEADER = "X-User-Id";
    public static final String USERNAME_HEADER = "X-User-Name";

    public static final String WS_TOKEN_PARAM = "access_token";

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationGatewayFilter.class);

    private static final PathPatternParser PARSER = new PathPatternParser();
    private static final List<PathPattern> WEBSOCKET_PATHS =
            List.of(PARSER.parse("/ws"), PARSER.parse("/ws/**"));

    private final JwtTokenService tokenService;
    private final ProblemResponseWriter problemWriter;
    private final List<PathPattern> publicPaths;

    public JwtAuthenticationGatewayFilter(JwtTokenService tokenService,
                                          ProblemResponseWriter problemWriter,
                                          GatewayPathProperties properties) {
        this.tokenService = tokenService;
        this.problemWriter = problemWriter;
        this.publicPaths = properties.getPublicPaths().stream().map(PARSER::parse).toList();
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        PathContainer path = request.getPath().pathWithinApplication();

        if (HttpMethod.OPTIONS.equals(request.getMethod()) || matches(publicPaths, path)) {
            return chain.filter(exchange.mutate().request(stripIdentityHeaders(request)).build());
        }

        String token = resolveToken(request, path);
        if (token == null) {
            return problemWriter.write(exchange, ErrorType.UNAUTHENTICATED,
                    "Falta el token de acceso");
        }

        AuthenticatedUser user;
        try {
            user = tokenService.verify(token);
        } catch (InvalidTokenException e) {
            log.debug("Token rechazado en {} {}: {}", request.getMethod(), path.value(), e.getMessage());
            return problemWriter.write(exchange, ErrorType.UNAUTHENTICATED,
                    "El token de acceso no es válido o ha expirado");
        }

        ServerHttpRequest mutated = request.mutate()
                .headers(headers -> {
                    headers.set(USER_ID_HEADER, user.id().toString());
                    headers.set(USERNAME_HEADER, user.username());
                })
                .build();
        return chain.filter(exchange.mutate().request(mutated).build());
    }

    private ServerHttpRequest stripIdentityHeaders(ServerHttpRequest request) {
        return request.mutate()
                .headers(headers -> {
                    headers.remove(USER_ID_HEADER);
                    headers.remove(USERNAME_HEADER);
                })
                .build();
    }

    private String resolveToken(ServerHttpRequest request, PathContainer path) {
        String token = JwtTokenService.extractBearer(request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION));
        if (token == null && matches(WEBSOCKET_PATHS, path)) {
            token = request.getQueryParams().getFirst(WS_TOKEN_PARAM);
            if (token != null && token.isBlank()) {
                token = null;
            }
        }
        return token;
    }

    private boolean matches(List<PathPattern> patterns, PathContainer path) {
        return patterns.stream().anyMatch(pattern -> pattern.matches(path));
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 100;
    }
}
