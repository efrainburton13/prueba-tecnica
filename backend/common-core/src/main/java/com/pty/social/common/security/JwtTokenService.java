package com.pty.social.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

public class JwtTokenService {
    private final JwtProperties properties;
    private final SecretKey key;

    public JwtTokenService(JwtProperties properties) {
        this.properties = properties;
        byte[] secret = properties.getSecret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < 32) {
            throw new IllegalStateException(
                    "security.jwt.secret debe tener al menos 32 bytes para HS256; recibidos: " + secret.length);
        }
        this.key = Keys.hmacShaKeyFor(secret);
    }

    public IssuedToken issue(UUID userId, String username) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(Duration.ofSeconds(properties.getExpirationSeconds()));
        String jti = UUID.randomUUID().toString();
        String token = Jwts.builder()
                .subject(userId.toString())
                .claim("username", username)
                .id(jti)
                .issuer(properties.getIssuer())
                .audience().add(properties.getAudience()).and()
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(key)
                .compact();
        return new IssuedToken(token, expiresAt, properties.getExpirationSeconds(), jti);
    }

    public AuthenticatedUser verify(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer(properties.getIssuer())
                    .requireAudience(properties.getAudience())
                    .clockSkewSeconds(properties.getClockSkewSeconds())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String username = claims.get("username", String.class);
            if (username == null || username.isBlank()) {
                throw new InvalidTokenException("El token no contiene el claim 'username'");
            }
            return new AuthenticatedUser(UUID.fromString(claims.getSubject()), username, claims.getId());
        } catch (JwtException | IllegalArgumentException e) {
            throw new InvalidTokenException("Token inválido", e);
        }
    }

    public static String extractBearer(String authorizationHeader) {
        if (authorizationHeader == null) return null;
        String prefix = "Bearer ";
        if (authorizationHeader.length() <= prefix.length()) return null;
        if (!authorizationHeader.regionMatches(true, 0, prefix, 0, prefix.length())) return null;
        String token = authorizationHeader.substring(prefix.length()).trim();
        return token.isEmpty() ? null : token;
    }

    public record IssuedToken(String value, Instant expiresAt, long expiresInSeconds, String tokenId) { }
}
