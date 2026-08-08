package com.pty.social.profile.infrastructure.persistence;

import com.pty.social.profile.domain.model.Alias;
import com.pty.social.profile.domain.model.Profile;
import com.pty.social.profile.domain.port.ProfileRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class JpaProfileRepository implements ProfileRepository {
    private final SpringDataProfileRepository delegate;

    JpaProfileRepository(SpringDataProfileRepository delegate) {
        this.delegate = delegate;
    }

    @Override
    public Optional<Profile> findByUserId(UUID userId) {
        return delegate.findById(userId);
    }

    @Override
    public Profile save(Profile profile) {
        return delegate.save(profile);
    }

    @Override
    public boolean existsByAlias(Alias alias) {
        return delegate.existsByAlias(alias.value());
    }
}
