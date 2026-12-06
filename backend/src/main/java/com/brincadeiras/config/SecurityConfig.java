package com.brincadeiras.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   @Value("${app.admin-key:}") String adminKey) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth
                        // Changing or removing activities requires the admin key
                        .requestMatchers(HttpMethod.PUT, "/activities/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/activities/**").hasRole("ADMIN")
                        // Everything else (reads, creating, AI generation, health) is public
                        .anyRequest().permitAll()
                )
                .addFilterBefore(new AdminKeyFilter(adminKey), UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Stateless API: no cookies or sessions, so CSRF does not apply
                .csrf(csrf -> csrf.disable());

        return http.build();
    }
}
