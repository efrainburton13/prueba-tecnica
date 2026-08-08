package com.pty.social.auth.infrastructure.persistence;

import com.pty.social.auth.domain.model.User;
import com.pty.social.auth.domain.model.Username;
import com.pty.social.auth.domain.port.UserRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class JpaUserRepository implements UserRepository {
    private final SpringDataUserRepository delegate;

    JpaUserRepository(SpringDataUserRepository delegate) {
        this.delegate = delegate;
    }

    @Override
    public Optional<User> findByUsername(Username username) {
        return delegate.findByUsername(username.value());
    }

    @Override
    public Optional<User> findById(UUID id) {
        return delegate.findById(id);
    }

    @Override
    public User save(User user) {
        return delegate.save(user);
    }
}
