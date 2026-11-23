package com.courseregistration.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
        @Size(max = 100, message = "Full name must be at most 100 characters")
        @jakarta.validation.constraints.NotBlank(message = "Full name is required")
        String fullName,

        @Size(max = 2000, message = "Bio must be at most 2000 characters")
        String bio,

        @Size(max = 30, message = "Phone number must be at most 30 characters")
        @Pattern(regexp = "^$|[+()0-9 .-]{7,30}", message = "Enter a valid phone number")
        String phoneNumber,

        @Size(max = 500, message = "Profile image URL must be at most 500 characters")
        @Pattern(regexp = "^$|https?://.{1,490}", message = "Profile image must be an HTTP(S) URL")
        String profileImageUrl,

        @Size(max = 1000, message = "Learning interests must be at most 1000 characters")
        String learningInterests
) {
}
