package com.pty.social.auth.interfaces.rest;

import com.pty.social.auth.application.AuthenticationService;
import com.pty.social.auth.domain.model.User;
import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.web.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Emisión y consulta del token de acceso")
public class AuthController {
    private final AuthenticationService authenticationService;

    public AuthController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Inicia sesión y devuelve un access token JWT")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Credenciales válidas"),
            @ApiResponse(responseCode = "400", description = "Cuerpo inválido", content = @io.swagger.v3.oas.annotations.media.Content),
            @ApiResponse(responseCode = "401", description = "Usuario o contraseña incorrectos", content = @io.swagger.v3.oas.annotations.media.Content)
    })
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        var result = authenticationService.login(request.username(), request.password());
        return ResponseEntity.ok(LoginResponse.from(result));
    }

    @GetMapping("/me")
    @Operation(summary = "Devuelve la identidad asociada al token presentado")
    public ResponseEntity<AccountResponse> me(@CurrentUser AuthenticatedUser currentUser) {
        User user = authenticationService.requireUser(currentUser.id());
        return ResponseEntity.ok(new AccountResponse(user.id().toString(), user.username(), user.createdAt().toString()));
    }
}
