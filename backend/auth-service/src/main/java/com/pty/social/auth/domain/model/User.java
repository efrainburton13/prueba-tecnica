package com.pty.social.auth.domain.model;

import com.pty.social.auth.domain.port.PasswordHasher;
import com.pty.social.common.error.DomainException;
import com.pty.social.common.error.ErrorType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {
    private static final String CREDENCIALES_INVALIDAS = "Usuario o contraseña incorrectos";

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "username", nullable = false, unique = true, length = 30)
    private String username;

    @Column(name = "password_hash", nullable = false, length = 72)
    private String passwordHash;

    @Column(name = "enabled", nullable = false)
    private boolean enabled;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    protected User() {  }

    private User(UUID id, Username username, String passwordHash, Instant createdAt) {
        this.id = id;
        this.username = username.value();
        this.passwordHash = passwordHash;
        this.enabled = true;
        this.createdAt = createdAt;
    }

    public static User register(Username username, String rawPassword, PasswordHasher hasher) {
        validatePasswordPolicy(rawPassword);
        return new User(UUID.randomUUID(), username, hasher.hash(rawPassword), Instant.now());
    }

    public void authenticate(String rawPassword, PasswordHasher hasher) {
        boolean matches = rawPassword != null && hasher.matches(rawPassword, this.passwordHash);
        if (!matches || !this.enabled) {
            throw new DomainException(ErrorType.INVALID_CREDENTIALS, CREDENCIALES_INVALIDAS);
        }
    }

    private static void validatePasswordPolicy(String rawPassword) {
        if (rawPassword == null || rawPassword.length() < 8) {
            throw DomainException.validation("La contraseña debe tener al menos 8 caracteres");
        }
    }

    public UUID id() { return id; }
    public String username() { return username; }
    public boolean isEnabled() { return enabled; }
    public Instant createdAt() { return createdAt; }
}
