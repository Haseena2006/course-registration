package com.courseregistration.controller;

import com.courseregistration.dto.AccountRequest;
import com.courseregistration.dto.AuthResponse;
import com.courseregistration.dto.LoginRequest;
import com.courseregistration.dto.UserResponse;
import com.courseregistration.dto.ProfileRequest;
import com.courseregistration.model.Role;
import com.courseregistration.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register/student")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse registerStudent(@Valid @RequestBody AccountRequest req) {
        return auth.registerStudent(req);
    }

    @PostMapping("/student/login")
    public AuthResponse studentLogin(@Valid @RequestBody LoginRequest req) {
        return auth.login(req, Role.STUDENT);
    }

    @PostMapping("/admin/login")
    public AuthResponse adminLogin(@Valid @RequestBody LoginRequest req) {
        return auth.login(req, Role.ADMIN);
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return auth.me(authentication.getName());
    }

    @PutMapping("/me")
    public UserResponse updateProfile(Authentication authentication, @Valid @RequestBody ProfileRequest request) {
        return auth.updateProfile(authentication.getName(), request);
    }
}
