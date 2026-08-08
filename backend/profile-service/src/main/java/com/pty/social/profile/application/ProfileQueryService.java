package com.pty.social.profile.application;

import com.pty.social.common.error.DomainException;
import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.web.observability.AuditLogger;
import com.pty.social.profile.domain.model.Profile;
import com.pty.social.profile.domain.port.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class ProfileQueryService {
    private static final String PROFILE_VIEWED = "PROFILE_VIEWED";

    private final ProfileRepository profiles;
    private final AuditLogger audit;

    public ProfileQueryService(ProfileRepository profiles, AuditLogger audit) {
        this.profiles = profiles;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public Profile findByUserId(UUID userId) {
        return profiles.findByUserId(userId)
                .orElseThrow(() -> DomainException.notFound("El perfil solicitado no existe"));
    }

    @Transactional(readOnly = true)
    public Profile findByUserId(AuthenticatedUser actor, UUID userId) {
        Profile profile = findByUserId(userId);
        if (!actor.id().equals(userId)) {
            audit.record(PROFILE_VIEWED, actor.id().toString(), userId.toString(),
                    Map.of("alias", profile.alias()));
        }
        return profile;
    }

    @Transactional(readOnly = true)
    public Profile findMine(AuthenticatedUser currentUser) {
        return findByUserId(currentUser.id());
    }
}
