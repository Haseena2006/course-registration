package com.courseregistration.dto;

import com.courseregistration.model.Review;
import java.time.Instant;

public record ReviewResponse(Long id, Long courseId, String studentName, int rating, String comment,
                             String visibility, Instant createdAt) {
    public static ReviewResponse from(Review r) {
        return new ReviewResponse(r.getId(), r.getCourse().getId(), r.getStudent().getFullName(),
                r.getRating(), r.getComment(), r.getVisibility().name(), r.getCreatedAt());
    }
}
