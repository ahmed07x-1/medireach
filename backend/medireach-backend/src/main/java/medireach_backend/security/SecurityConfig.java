package medireach_backend.security;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http)
            throws Exception {

        http

            // ==========================================
            // CSRF
            // ==========================================

            .csrf(csrf -> csrf.disable())

            // ==========================================
            // STATELESS JWT
            // ==========================================

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            // ==========================================
            // AUTHORIZATION
            // ==========================================

            .authorizeHttpRequests(auth -> auth

                .requestMatchers("/uploads/**").permitAll()

                // --------------------------------------
                // CORS PREFLIGHT
                // --------------------------------------

                .requestMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                ).permitAll()

                // --------------------------------------
                // PUBLIC AUTH
                // --------------------------------------

                .requestMatchers(
                    "/auth/register"
                ).permitAll()

                .requestMatchers(
                    "/auth/login"
                ).permitAll()

                .requestMatchers(
                    "/auth/register/ngo"
                ).permitAll()

                // --------------------------------------
                // FORGOT PASSWORD
                // --------------------------------------

                .requestMatchers(
                    "/auth/forgot-password"
                ).permitAll()

                .requestMatchers(
                    "/auth/verify-otp"
                ).permitAll()

                .requestMatchers(
                    "/auth/reset-password"
                ).permitAll()

                // --------------------------------------
                // DONATION APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/donations/pending"
                ).hasRole("VERIFIER")

                .requestMatchers(
                    "/api/donations/donor/**"
                ).hasRole("DONOR")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/donations"
                ).hasRole("DONOR")

                // --------------------------------------
                // DONOR APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/donor/**"
                ).hasRole("DONOR")

                // --------------------------------------
                // NGO / CLINIC APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/ngo/**"
                ).hasRole("NGO_CLINIC")

                // --------------------------------------
                // VERIFIER APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/verifier/**"
                ).hasRole("VERIFIER")

                // --------------------------------------
                // ADMIN APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/admin/**"
                ).authenticated()

                // --------------------------------------
                // NOTIFICATION APIs
                // --------------------------------------

                .requestMatchers(
                    "/api/notifications/**"
                ).authenticated()

                // --------------------------------------
                // EVERYTHING ELSE
                // --------------------------------------

                .anyRequest().authenticated()
            )

            // ==========================================
            // JWT FILTER
            // ==========================================

            .addFilterBefore(
                jwtAuthFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    // =====================================================
    // CORS
    // =====================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:5173}")
            String allowedOrigins) {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of(allowedOrigins.split(","))
        );

        configuration.setAllowedMethods(
            List.of(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "OPTIONS"
            )
        );

        configuration.setAllowedHeaders(
            List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
            "/**",
            configuration
        );

        return source;
    }
}