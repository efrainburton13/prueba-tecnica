package com.pty.social.profile.infrastructure.persistence;

import com.pty.social.profile.domain.model.Profile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

interface SpringDataProfileRepository extends JpaRepository<Profile, UUID> {
    boolean existsByAlias(String alias);
}
