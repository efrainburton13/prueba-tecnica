package com.pty.social.gateway.config;

import com.pty.social.common.security.JwtProperties;
import com.pty.social.common.security.JwtTokenService;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties({ JwtProperties.class, GatewayPathProperties.class })
public class GatewayJwtConfiguration {
    @Bean
    public JwtTokenService jwtTokenService(JwtProperties properties) {
        return new JwtTokenService(properties);
    }
}
