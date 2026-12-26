package es.udc.fic.corpuslab.common.security;

import java.nio.charset.StandardCharsets;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.http.HttpStatus;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    @Order(1)
    SecurityFilterChain oauthSecurityFilterChain(
            HttpSecurity http,
            ObjectProvider<org.springframework.security.oauth2.client.registration.ClientRegistrationRepository> clientRegistrationRepositoryProvider,
            ObjectProvider<AuthenticationSuccessHandler> successHandlerProvider,
            ObjectProvider<AuthenticationFailureHandler> failureHandlerProvider) {
        try {
            http.csrf(AbstractHttpConfigurer::disable)
                    .securityMatcher("/oauth2/**", "/login/oauth2/**")
                    .authorizeHttpRequests(auth -> auth
                            .anyRequest().permitAll())
                    .httpBasic(AbstractHttpConfigurer::disable)
                    .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED));

            if (clientRegistrationRepositoryProvider.getIfAvailable() != null) {
                AuthenticationSuccessHandler successHandler = successHandlerProvider.getIfAvailable();
                AuthenticationFailureHandler failureHandler = failureHandlerProvider.getIfAvailable();

                if (successHandler != null && failureHandler != null) {
                    http.oauth2Login(oauth -> oauth
                            .successHandler(successHandler)
                            .failureHandler(failureHandler));
                }
            }

            return http.build();
        } catch (Exception ex) {
            throw new IllegalStateException("Could not configure OAuth security filter chain", ex);
        }
    }

    @Bean
    @Order(2)
    SecurityFilterChain apiSecurityFilterChain(HttpSecurity http) {
        try {
            return http
                    .securityMatcher("/api/**")
                    .csrf(AbstractHttpConfigurer::disable)
                    .authorizeHttpRequests(auth -> auth
                            .requestMatchers(
                                    "/api/auth/signup",
                                    "/api/auth/login",
                                    "/api/auth/logout",
                                    "/api/auth/oauth/exchange",
                                    "/api/auth/forgot-password",
                                    "/api/auth/verify-reset-code",
                                    "/api/auth/reset-password")
                            .permitAll()
                            .anyRequest().authenticated())
                    .exceptionHandling(
                            ex -> ex.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                    .httpBasic(AbstractHttpConfigurer::disable)
                    .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {
                    }))
                    .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                    .build();
        } catch (Exception ex) {
            throw new IllegalStateException("Could not configure API security filter chain", ex);
        }
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    JwtEncoder jwtEncoder(@Value("${app.jwt.secret}") String jwtSecret) {
        validateJwtSecret(jwtSecret);
        SecretKey secretKey = new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        return new NimbusJwtEncoder(new ImmutableSecret<>(secretKey));
    }

    @Bean
    JwtDecoder jwtDecoder(
            @Value("${app.jwt.secret}") String jwtSecret,
            ObjectProvider<OAuth2TokenValidator<Jwt>> tokenValidators) {
        validateJwtSecret(jwtSecret);
        SecretKey secretKey = new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder.withSecretKey(secretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        jwtDecoder.setJwtValidator(JwtValidators.createDefaultWithValidators(tokenValidators.orderedStream().toList()));
        return jwtDecoder;
    }

    private void validateJwtSecret(String jwtSecret) {
        if (jwtSecret == null || jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("app.jwt.secret must be at least 32 bytes for HS256");
        }
    }
}
