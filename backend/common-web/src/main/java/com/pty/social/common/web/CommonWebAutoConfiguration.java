package com.pty.social.common.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pty.social.common.security.JwtProperties;
import com.pty.social.common.security.JwtTokenService;
import com.pty.social.common.web.error.ApiExceptionHandler;
import com.pty.social.common.web.error.ProblemAuthenticationEntryPoint;
import com.pty.social.common.web.observability.AuditLogger;
import com.pty.social.common.web.observability.CorrelationIdFilter;
import com.pty.social.common.web.security.JwtAuthenticationFilter;
import com.pty.social.common.web.security.SecurityPathProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration(proxyBeanMethods = false)
@EnableWebSecurity
@EnableConfigurationProperties({JwtProperties.class, SecurityPathProperties.class})
public class CommonWebAutoConfiguration {
    private static final String[] ALWAYS_PUBLIC = {
            "/health", "/info", "/prometheus", "/metrics", "/metrics/**",
            "/v3/api-docs", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**", "/docs", "/docs/**"
    };

    @Bean
    @ConditionalOnMissingBean
    public JwtTokenService jwtTokenService(JwtProperties properties) {
        return new JwtTokenService(properties);
    }

    @Bean
    @ConditionalOnMissingBean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter(JwtTokenService tokenService) {
        return new JwtAuthenticationFilter(tokenService);
    }

    @Bean
    public CorrelationIdFilter correlationIdFilter() {
        return new CorrelationIdFilter();
    }

    @Bean
    public ApiExceptionHandler apiExceptionHandler() {
        return new ApiExceptionHandler();
    }

    @Bean
    public ProblemAuthenticationEntryPoint problemAuthenticationEntryPoint(ObjectMapper objectMapper) {
        return new ProblemAuthenticationEntryPoint(objectMapper);
    }

    @Bean
    @ConditionalOnMissingBean
    public AuditLogger auditLogger(@Value("${spring.application.name:unknown-service}") String serviceName) {
        return new AuditLogger(serviceName);
    }

    @Bean
    @ConditionalOnMissingBean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   JwtAuthenticationFilter jwtFilter,
                                                   CorrelationIdFilter correlationIdFilter,
                                                   ProblemAuthenticationEntryPoint entryPoint,
                                                   SecurityPathProperties paths) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> {
                auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();
                auth.requestMatchers(ALWAYS_PUBLIC).permitAll();
                if (!paths.getPublicPaths().isEmpty()) {
                    auth.requestMatchers(paths.getPublicPaths().toArray(String[]::new)).permitAll();
                }
                auth.anyRequest().authenticated();
            })
            .exceptionHandling(e -> e.authenticationEntryPoint(entryPoint).accessDeniedHandler(entryPoint))
            .addFilterBefore(correlationIdFilter, org.springframework.security.web.context.SecurityContextHolderFilter.class)
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

}
