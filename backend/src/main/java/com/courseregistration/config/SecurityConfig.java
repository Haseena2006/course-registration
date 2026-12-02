
package com.courseregistration.config;

import com.courseregistration.security.JwtAuthFilter;
import com.courseregistration.security.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtService jwtService,
            ObjectMapper mapper
    ) throws Exception {

        http
                .csrf(AbstractHttpConfigurer::disable)

                .cors(Customizer.withDefaults())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .authorizeHttpRequests(auth -> auth

                        // Allow preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Public frontend files
                        .requestMatchers(
                                "/",
                                "/index.html",
                                "/assets/**",
                                "/favicon.ico",
                                "/vite.svg"
                        ).permitAll()

                        // Authentication endpoints
                        .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/auth/me").authenticated()
                        .requestMatchers("/api/auth/**").permitAll()

                        // Public GET APIs
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/stats",
                                "/api/reviews/featured"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/courses",
                                "/api/courses/**"
                        ).permitAll()

                        // Student review submission
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/courses/*/reviews"
                        ).hasRole("STUDENT")

                        // Admin-only APIs
                        .requestMatchers("/api/courses/**").hasRole("ADMIN")
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // Student-only APIs
                        .requestMatchers(
                                "/api/wishlist/**",
                                "/api/learning/**",
                                "/api/bookings/**"
                        ).hasRole("STUDENT")

                        // All other API endpoints require authentication
                        .requestMatchers("/api/**").authenticated()

                        // Allow React frontend routes
                        .anyRequest().permitAll()
                )

                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint((req, res, ex) ->
                                writeError(
                                        res,
                                        mapper,
                                        401,
                                        "Authentication required or token expired"
                                )
                        )

                        .accessDeniedHandler((req, res, ex) ->
                                writeError(
                                        res,
                                        mapper,
                                        403,
                                        "You do not have permission to perform this action"
                                )
                        )
                )

                .addFilterBefore(
                        new JwtAuthFilter(jwtService),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") String allowedOrigins
    ) {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(
                Arrays.stream(allowedOrigins.split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList()
        );

        config.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        config.setAllowedHeaders(
                List.of("Authorization", "Content-Type", "Accept")
        );

        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/api/**", config);

        return source;
    }

    private static void writeError(
            jakarta.servlet.http.HttpServletResponse res,
            ObjectMapper mapper,
            int status,
            String message
    ) throws java.io.IOException {

        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);

        mapper.writeValue(
                res.getOutputStream(),
                Map.of(
                        "timestamp", Instant.now().toString(),
                        "status", status,
                        "message", message
                )
        );
    }
}

