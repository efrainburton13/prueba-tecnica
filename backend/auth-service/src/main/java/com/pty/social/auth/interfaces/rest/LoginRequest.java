package com.pty.social.auth.interfaces.rest;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Credenciales de acceso")
public record LoginRequest(

        @Schema(example = "ana.torres")
        @NotBlank(message = "el usuario es obligatorio")
        @Size(max = 30, message = "el usuario no puede exceder 30 caracteres")
        String username,

        @Schema(example = "Password123!")
        @NotBlank(message = "la contraseña es obligatoria")
        @Size(max = 72, message = "la contraseña no puede exceder 72 caracteres")
        String password
) { }
