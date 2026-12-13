package com.example.demo;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
public class AuthController {
    private final AppUserRepository repo;
    private final PasswordEncoder encoder;

    public AuthController(AppUserRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    record RegisterRequest(String email, String password) {}

    @PostMapping("/api/register")
    public Map<String, String> register(@RequestBody RegisterRequest r) {
        if (r.email() == null || !r.email().contains("@") || r.password() == null || r.password().length() < 8)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if (repo.findByEmail(r.email()).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        AppUser u = new AppUser();
        u.setEmail(r.email());
        u.setPassword(encoder.encode(r.password()));
        u.setRole("CLIENT");
        repo.save(u);
        return Map.of("email", r.email());
    }

    @GetMapping("/api/me")
    public Map<String, Object> me(Authentication auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean delivery = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DELIVERY"));
        return Map.of("email", auth.getName(), "admin", admin, "delivery", delivery);
    }
}
