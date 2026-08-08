package com.pty.social.auth.interfaces.rest;

import com.pty.social.auth.application.AuthenticationService.AuthenticationResult;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Token de acceso y datos mínimos de la cuenta")
public record LoginResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserSummary user
) {
    public static LoginResponse from(AuthenticationResult result) {
        return new LoginResponse(result.accessToken(), "Bearer", result.expiresIn(),
                new UserSummary(result.userId().toString(), result.username()));
    }

    public record UserSummary(String id, String username) { }
}
