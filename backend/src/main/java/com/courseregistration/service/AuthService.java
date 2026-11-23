package com.courseregistration.service;

import com.courseregistration.dto.AccountRequest;
import com.courseregistration.dto.AuthResponse;
import com.courseregistration.dto.LoginRequest;
import com.courseregistration.dto.UserResponse;
import com.courseregistration.dto.ProfileRequest;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.Role;
import com.courseregistration.model.User;
import com.courseregistration.repository.UserRepository;
import com.courseregistration.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String INVALID = "Invalid email or password";

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public UserResponse registerStudent(AccountRequest req) {
        String email = normalize(req.email());
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User user = users.save(new User(req.fullName().trim(), email, encoder.encode(req.password()), Role.STUDENT));
        return UserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req, Role expectedRole) {
        User user = users.findByEmail(normalize(req.email()))
                .filter(u -> u.getRole() == expectedRole)
                .filter(u -> encoder.matches(req.password(), u.getPassword()))
                .orElseThrow(() -> ApiException.unauthorized(INVALID));
        return new AuthResponse(jwt.generateToken(user), "Bearer", jwt.getExpirationSeconds(),
                UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me(String email) {
        return users.findByEmail(email).map(UserResponse::from)
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
    }

    @Transactional
    public UserResponse updateProfile(String email, ProfileRequest request) {
        User user = users.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        user.setFullName(request.fullName().trim());
        user.setBio(blankToNull(request.bio()));
        user.setPhoneNumber(blankToNull(request.phoneNumber()));
        user.setProfileImageUrl(blankToNull(request.profileImageUrl()));
        user.setLearningInterests(blankToNull(request.learningInterests()));
        return UserResponse.from(user);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase();
    }
}
