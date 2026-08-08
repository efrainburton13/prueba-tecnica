package com.pty.social.post.interfaces.rest;

import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.web.security.CurrentUser;
import com.pty.social.post.application.PostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.UUID;

@RestController
@RequestMapping("/api/posts")
@Tag(name = "Publicaciones", description = "Feed, creación de publicaciones y likes")
public class PostController {
    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    @Operation(summary = "Lista el feed paginado",
            description = "Por defecto devuelve las publicaciones de los demás usuarios (scope=others). "
                    + "Con scope=all se incluyen las propias. Orden cronológico descendente.")
    public PageResponse<PostResponse> feed(
            @CurrentUser AuthenticatedUser currentUser,
            @Parameter(description = "Página, base 0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Tamaño de página, máximo 50") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "others | all") @RequestParam(required = false) String scope) {
        var result = postService.feed(currentUser, page, size, PostService.FeedScope.from(scope));
        return PageResponse.from(result, PostResponse::from);
    }

    @PostMapping
    @Operation(summary = "Crea una publicación",
            description = "La fecha de publicación la asigna el servidor; el cliente no puede fijarla.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Publicación creada"),
            @ApiResponse(responseCode = "400", description = "Mensaje vacío o demasiado largo",
                    content = @io.swagger.v3.oas.annotations.media.Content)
    })
    public ResponseEntity<PostResponse> create(@CurrentUser AuthenticatedUser currentUser,
                                               @Valid @RequestBody CreatePostRequest request) {
        var created = postService.publish(currentUser, request.message());
        var location = UriComponentsBuilder.fromPath("/api/posts/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(PostResponse.from(created));
    }

    @GetMapping("/{postId}")
    @Operation(summary = "Devuelve una publicación concreta")
    public PostResponse byId(@CurrentUser AuthenticatedUser currentUser, @PathVariable UUID postId) {
        return PostResponse.from(postService.findById(currentUser, postId));
    }

    @PostMapping("/{postId}/likes")
    @Operation(summary = "Da like a una publicación",
            description = "Idempotente: repetirlo devuelve el mismo estado sin volver a contar. "
                    + "Los suscriptores de /topic/posts.likes reciben el nuevo total en tiempo real.")
    public LikeResponse like(@CurrentUser AuthenticatedUser currentUser, @PathVariable UUID postId) {
        return LikeResponse.from(postService.like(currentUser, postId));
    }

    @DeleteMapping("/{postId}/likes")
    @Operation(summary = "Retira el like de una publicación", description = "Igualmente idempotente.")
    public LikeResponse unlike(@CurrentUser AuthenticatedUser currentUser, @PathVariable UUID postId) {
        return LikeResponse.from(postService.unlike(currentUser, postId));
    }
}
