package com.pty.social.post.interfaces.rest;

import com.pty.social.post.application.PostService.PostView;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Publicación tal y como la ve el usuario autenticado")
public record PostResponse(
        String id,
        String message,
        String authorId,
        String authorUsername,
        String authorAlias,
        String publishedAt,
        int likeCount,
        boolean likedByMe
) {
    public static PostResponse from(PostView view) {
        return new PostResponse(
                view.id().toString(),
                view.message(),
                view.authorId().toString(),
                view.authorUsername(),
                view.authorAlias(),
                view.publishedAt().toString(),
                view.likeCount(),
                view.likedByMe());
    }
}
