package com.pty.social.post.interfaces.rest;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Contenido de una nueva publicación. La fecha la asigna el servidor al guardar.")
public record CreatePostRequest(

        @Schema(example = "Primer día en la oficina nueva y ya se rompió la cafetera.", maxLength = 500)
        @NotBlank(message = "el mensaje no puede estar vacío")
        @Size(max = 500, message = "el mensaje no puede superar 500 caracteres")
        String message
) { }
