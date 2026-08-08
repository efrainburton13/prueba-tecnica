package com.pty.social.profile.interfaces.rest;

import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.web.security.CurrentUser;
import com.pty.social.profile.application.ProfileQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/profiles")
@Tag(name = "Perfiles", description = "Consulta del perfil propio y del de otros usuarios")
public class ProfileController {
    private final ProfileQueryService profileQueryService;

    public ProfileController(ProfileQueryService profileQueryService) {
        this.profileQueryService = profileQueryService;
    }

    @GetMapping("/me")
    @Operation(summary = "Devuelve el perfil asociado al token presentado")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Perfil del usuario autenticado"),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content),
            @ApiResponse(responseCode = "404", description = "El token es válido pero no hay perfil dado de alta", content = @Content)
    })
    public ResponseEntity<ProfileResponse> me(@CurrentUser AuthenticatedUser currentUser) {
        return ResponseEntity.ok(ProfileResponse.from(profileQueryService.findMine(currentUser)));
    }

    @GetMapping("/{userId}")
    @Operation(summary = "Devuelve el perfil de un usuario cualquiera")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Perfil encontrado"),
            @ApiResponse(responseCode = "400", description = "El identificador no es un UUID", content = @Content),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content),
            @ApiResponse(responseCode = "404", description = "No existe perfil con ese identificador", content = @Content)
    })
    public ResponseEntity<ProfileResponse> byUserId(
            @Parameter(description = "Identificador del usuario", example = "00000000-0000-0000-0000-000000000001")
            @PathVariable UUID userId,
            @CurrentUser AuthenticatedUser currentUser) {
        return ResponseEntity.ok(ProfileResponse.from(profileQueryService.findByUserId(currentUser, userId)));
    }
}
