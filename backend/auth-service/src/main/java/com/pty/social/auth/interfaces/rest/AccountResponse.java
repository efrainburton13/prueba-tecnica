package com.pty.social.auth.interfaces.rest;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Identidad asociada al token")
public record AccountResponse(String id, String username, String createdAt) { }
