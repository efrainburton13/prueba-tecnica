package com.pty.social.post.infrastructure.realtime;

import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.security.InvalidTokenException;
import com.pty.social.common.security.JwtTokenService;
import com.pty.social.common.web.observability.AuditLogger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.Map;

@Component
public class StompAuthChannelInterceptor implements ChannelInterceptor {
    private static final Logger log = LoggerFactory.getLogger(StompAuthChannelInterceptor.class);

    private final JwtTokenService tokenService;
    private final AuditLogger audit;

    public StompAuthChannelInterceptor(JwtTokenService tokenService, AuditLogger audit) {
        this.tokenService = tokenService;
        this.audit = audit;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            AuthenticatedUser user = authenticate(accessor);
            accessor.setUser(new StompPrincipal(user));
            audit.record("WS_CONNECTED", user.id().toString(), accessor.getSessionId(), Map.of());
        }

        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            String destination = accessor.getDestination();
            if (destination == null || !(destination.equals(RealtimeMessages.TOPIC_LIKES)
                    || destination.equals(RealtimeMessages.TOPIC_POSTS))) {
                throw new MessageDeliveryException("Destino no permitido: " + destination);
            }
        }

        return message;
    }

    private AuthenticatedUser authenticate(StompHeaderAccessor accessor) {
        String token = JwtTokenService.extractBearer(accessor.getFirstNativeHeader("Authorization"));
        if (token == null) {
            Map<String, Object> attributes = accessor.getSessionAttributes();
            Object fromHandshake = attributes == null ? null : attributes.get(AccessTokenHandshakeInterceptor.ATTRIBUTE);
            token = fromHandshake instanceof String value ? value : null;
        }
        if (token == null) {
            throw new MessageDeliveryException("Se requiere un token de acceso para abrir la conexión");
        }
        try {
            return tokenService.verify(token);
        } catch (InvalidTokenException e) {
            log.debug("CONNECT rechazado: {}", e.getMessage());
            throw new MessageDeliveryException("Token de acceso inválido");
        }
    }

    public record StompPrincipal(AuthenticatedUser user) implements Principal {
        @Override
        public String getName() { return user.id().toString(); }
    }
}
