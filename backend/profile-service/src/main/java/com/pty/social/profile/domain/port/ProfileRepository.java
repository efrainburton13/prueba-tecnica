package com.pty.social.profile.domain.port;

import com.pty.social.profile.domain.model.Alias;
import com.pty.social.profile.domain.model.Profile;

import java.util.Optional;
import java.util.UUID;

public interface ProfileRepository {
    Optional<Profile> findByUserId(UUID userId);

    Profile save(Profile profile);

    boolean existsByAlias(Alias alias);
}
