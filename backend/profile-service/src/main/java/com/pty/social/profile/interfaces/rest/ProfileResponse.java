package com.pty.social.profile.interfaces.rest;

import com.pty.social.profile.domain.model.Profile;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Perfil público de un usuario")
public record ProfileResponse(

        @Schema(example = "00000000-0000-0000-0000-000000000001")
        String userId,

        @Schema(example = "ana.torres")
        String username,

        @Schema(description = "Nombres", example = "Ana Lucía")
        String firstName,

        @Schema(description = "Apellidos", example = "Torres Bermúdez")
        String lastName,

        @Schema(description = "Fecha de nacimiento en ISO-8601", example = "1994-03-21", format = "date")
        String birthDate,

        @Schema(example = "anitat")
        String alias,

        @Schema(description = "Edad en años cumplidos, derivada de la fecha de nacimiento", example = "31")
        int age
) {
    public static ProfileResponse from(Profile profile) {
        return new ProfileResponse(
                profile.userId().toString(),
                profile.username(),
                profile.firstName(),
                profile.lastName(),
                profile.birthDate().toString(),
                profile.alias(),
                profile.age());
    }
}
