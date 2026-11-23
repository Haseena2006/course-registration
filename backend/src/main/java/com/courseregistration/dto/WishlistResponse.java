package com.courseregistration.dto;

import com.courseregistration.model.Course;
import com.courseregistration.model.WishlistItem;
import java.time.Instant;

public record WishlistResponse(Long id, Instant savedAt, Long courseId, String code, String title, String category,
                               String instructor, int durationWeeks, String level, String thumbnailUrl,
                               String description, int capacity, long enrolledCount, long availableSeats,
                               String status) {
    public static WishlistResponse from(WishlistItem item, long enrolled) {
        Course c = item.getCourse();
        return new WishlistResponse(item.getId(), item.getCreatedAt(), c.getId(), c.getCode(), c.getTitle(),
                c.getCategory(), c.getInstructor(), c.getDurationWeeks(), c.getLevel(), c.getThumbnailUrl(),
                c.getDescription(), c.getCapacity(), enrolled, Math.max(0, c.getCapacity() - enrolled),
                c.getStatus().name());
    }
}
