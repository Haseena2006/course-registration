package com.courseregistration.dto;

import com.courseregistration.model.Role;
import com.courseregistration.model.User;

/** Public view of an account. Never contains the password hash. */
public record UserResponse(Long id, String fullName, String email, Role role, String bio, String phoneNumber,
                           String profileImageUrl, String learningInterests, java.time.Instant createdAt) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getBio(),
                user.getPhoneNumber(), user.getProfileImageUrl(), user.getLearningInterests(), user.getCreatedAt());
    }
}
