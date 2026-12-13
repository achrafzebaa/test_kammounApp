package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable()) // local development only
            .authorizeHttpRequests(a -> a
                .requestMatchers("/", "/index.html", "/error", "/api/register").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products", "/api/categories", "/api/config", "/uploads/products/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/products", "/api/categories", "/api/products/*/image").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/products/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("ADMIN")
                .requestMatchers("/api/delivery/**").hasRole("DELIVERY")
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults());
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean
    UserDetailsService users(AppUserRepository repo) {
        return email -> repo.findByEmail(email)
            .map(u -> User.withUsername(u.getEmail()).password(u.getPassword()).roles(u.getRole()).build())
            .orElseThrow(() -> new UsernameNotFoundException(email));
    }

    @Bean
    CommandLineRunner delivery(AppUserRepository repo, PasswordEncoder enc) {
        return args -> {
            AppUser u = repo.findByEmail("livreur@shop.tn").orElseGet(AppUser::new);
            u.setEmail("livreur@shop.tn");
            u.setPassword(enc.encode("Livreur123")); // local testing only
            u.setRole("DELIVERY");
            repo.save(u);
        };
    }

    // creates (or updates) the admin account at every start
    @Bean
    CommandLineRunner admin(AppUserRepository repo, PasswordEncoder enc,
            @Value("${app.admin.email}") String email, @Value("${app.admin.password}") String password) {
        return args -> {
            AppUser u = repo.findByEmail(email).orElseGet(AppUser::new);
            u.setEmail(email);
            u.setPassword(enc.encode(password));
            u.setRole("ADMIN");
            repo.save(u);
        };
    }
}
