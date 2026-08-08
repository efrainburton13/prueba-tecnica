package com.pty.social.auth.application;

import com.pty.social.auth.domain.model.User;
import com.pty.social.auth.domain.model.Username;
import com.pty.social.auth.domain.port.PasswordHasher;
import com.pty.social.auth.domain.port.UserRepository;
import com.pty.social.common.error.DomainException;
import com.pty.social.common.error.ErrorType;
import com.pty.social.common.security.JwtTokenService;
import com.pty.social.common.web.observability.AuditLogger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class AuthenticationService {
    private final UserRepository users;
    private final PasswordHasher passwordHasher;
    private final JwtTokenService tokenService;
    private final AuditLogger audit;

    public AuthenticationService(UserRepository users, PasswordHasher passwordHasher,
                                 JwtTokenService tokenService, AuditLogger audit) {
        this.users = users;
        this.passwordHasher = passwordHasher;
        this.tokenService = tokenService;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public AuthenticationResult login(String rawUsername, String rawPassword) {
        Username username;
        try {
            username = new Username(rawUsername);
        } catch (DomainException e) {
            audit.record("LOGIN_FAILED", "anonymous", String.valueOf(rawUsername), Map.of("reason", "malformed-username"));
            throw new DomainException(ErrorType.INVALID_CREDENTIALS, "Usuario o contraseña incorrectos");
        }

        User user = users.findByUsername(username).orElse(null);
        if (user == null) {
            audit.record("LOGIN_FAILED", "anonymous", username.value(), Map.of("reason", "unknown-user"));
            throw new DomainException(ErrorType.INVALID_CREDENTIALS, "Usuario o contraseña incorrectos");
        }

        try {
            user.authenticate(rawPassword, passwordHasher);
        } catch (DomainException e) {
            audit.record("LOGIN_FAILED", user.id().toString(), username.value(), Map.of("reason", "bad-password"));
            throw e;
        }

        var token = tokenService.issue(user.id(), user.username());
        audit.record("LOGIN_SUCCEEDED", user.id().toString(), username.value(), Map.of("jti", token.tokenId()));

        return new AuthenticationResult(token.value(), token.expiresInSeconds(), user.id(), user.username());
    }

    @Transactional(readOnly = true)
    public User requireUser(UUID id) {
        return users.findById(id).orElseThrow(() -> DomainException.notFound("El usuario no existe"));
    }

    public record AuthenticationResult(String accessToken, long expiresIn, UUID userId, String username) { }
}
