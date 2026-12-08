package com.example.parking.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Spring Security (exigence commune n°5) :
 *  - authentification HTTP Basic (pas de session) ;
 *  - quatre roles avec des droits differents :
 *      ADMIN    -> configuration (utilisateurs, suppression)
 *      MANAGER  -> gestion metier (places, reservations, abonnements, vehicules)
 *      OPERATOR -> operations quotidiennes (entrees / sorties)
 *      USER     -> consultation uniquement
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // API REST stateless : pas de cookie de session, CSRF inutile
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Console H2 en developpement
                .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/h2-console/**").permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/api/**").permitAll()

                        // Consultation : tous les roles connectes
                        .requestMatchers(HttpMethod.GET, "/api/**").authenticated()

                        // Utilisateurs = configuration -> ADMIN seul
                        .requestMatchers(HttpMethod.POST, "/api/users").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("ADMIN")

                        // Operations quotidiennes -> OPERATOR et plus
                        .requestMatchers(HttpMethod.POST, "/api/parking/entries",
                                "/api/parking/exits", "/api/reservations")
                        .hasAnyRole("ADMIN", "MANAGER", "OPERATOR")

                        // Places et abonnements -> gestion metier
                        .requestMatchers(HttpMethod.POST, "/api/parking/spaces", "/api/subscriptions")
                        .hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers(HttpMethod.PUT, "/api/parking/spaces/**", "/api/subscriptions/**")
                        .hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers(HttpMethod.DELETE, "/api/parking/spaces/**", "/api/subscriptions/**")
                        .hasAnyRole("ADMIN", "MANAGER")

                        // Toute autre ecriture -> gestion metier
                        .requestMatchers(HttpMethod.POST, "/api/**").hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers(HttpMethod.PUT, "/api/**").hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers(HttpMethod.DELETE, "/api/**").hasAnyRole("ADMIN", "MANAGER")

                        .anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .logout(logout -> logout.disable());

        return http.build();
    }

    /** Comptes de demonstration (a remplacer par la table utilisateurs en production). */
    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder encoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername("admin@parking.local").password(encoder.encode("admin123")).roles("ADMIN").build(),
                User.withUsername("manager@parking.local").password(encoder.encode("manager123")).roles("MANAGER").build(),
                User.withUsername("operator@parking.local").password(encoder.encode("operator123")).roles("OPERATOR").build(),
                User.withUsername("user@parking.local").password(encoder.encode("user123")).roles("USER").build());
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("http://localhost:*", "http://127.0.0.1:*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}
