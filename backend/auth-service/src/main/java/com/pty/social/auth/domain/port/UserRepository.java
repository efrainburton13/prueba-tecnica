package com.pty.social.auth.domain.port;

import com.pty.social.auth.domain.model.User;
import com.pty.social.auth.domain.model.Username;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository {
    Optional<User> findByUsername(Username username);

    Optional<User> findById(UUID id);

    User save(User user);
}
