package com.courseregistration.dto;

import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;

public record CourseResponse(
        Long id,
        String code,
        String title,
        String description,
        String category,
        String instructor,
        int durationWeeks,
        String level,
        String thumbnailUrl,
        String learningOutcomes,
        String prerequisites,
        String language,
        int capacity,
        long enrolledCount,
        long availableSeats,
        CourseStatus status
) {
    public static CourseResponse from(Course c, long enrolled) {
        return new CourseResponse(c.getId(), c.getCode(), c.getTitle(), c.getDescription(), c.getCategory(),
                c.getInstructor(), c.getDurationWeeks(), c.getLevel(), c.getThumbnailUrl(),
                c.getLearningOutcomes(), c.getPrerequisites(), c.getLanguage(), c.getCapacity(), enrolled,
                Math.max(0, c.getCapacity() - enrolled), c.getStatus());
    }
}
