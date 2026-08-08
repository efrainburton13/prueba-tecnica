package com.pty.social.post.interfaces.rest;

import com.pty.social.post.application.PostService.LikeResult;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Estado del like tras la operación. La operación es idempotente.")
public record LikeResponse(String postId, int likeCount, boolean likedByMe) {
    public static LikeResponse from(LikeResult result) {
        return new LikeResponse(result.postId().toString(), result.likeCount(), result.likedByMe());
    }
}
