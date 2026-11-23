package com.courseregistration.dto;

import com.courseregistration.model.CourseStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CourseRequest(
        @NotBlank(message = "Course code is required")
        @Size(max = 20, message = "Code must be at most 20 characters")
        String code,

        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be at most 150 characters")
        String title,

        @NotBlank(message = "Description is required")
        @Size(max = 2000, message = "Description must be at most 2000 characters")
        String description,

        @NotBlank(message = "Category is required")
        @Size(max = 60, message = "Category must be at most 60 characters")
        String category,

        @NotBlank(message = "Instructor is required")
        @Size(max = 100, message = "Instructor must be at most 100 characters")
        String instructor,

        @NotNull(message = "Duration is required")
        @Min(value = 1, message = "Duration must be at least 1 week")
        @Max(value = 104, message = "Duration must be at most 104 weeks")
        Integer durationWeeks,

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be at least 1")
        @Max(value = 1000, message = "Capacity must be at most 1000")
        Integer capacity,

        @jakarta.validation.constraints.Pattern(regexp = "Beginner|Intermediate|Advanced", message = "Choose a valid course level")
        String level,

        @Size(max = 500, message = "Thumbnail URL must be at most 500 characters")
        @jakarta.validation.constraints.Pattern(regexp = "^$|https?://.{1,490}", message = "Thumbnail URL must be an HTTP(S) URL")
        String thumbnailUrl,

        @Size(max = 4000, message = "Learning outcomes must be at most 4000 characters")
        String learningOutcomes,

        @Size(max = 2000, message = "Prerequisites must be at most 2000 characters")
        String prerequisites,

        @Size(max = 40, message = "Language must be at most 40 characters")
        String language,

        CourseStatus status
) {
}
