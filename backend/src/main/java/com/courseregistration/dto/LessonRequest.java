package com.courseregistration.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LessonRequest(
        @Min(1) int lessonOrder,
        @NotBlank @Size(max = 150) String title,
        @Size(max = 4000) String description,
        @Size(max = 1000)
        @Pattern(regexp = "^$|https?://.{1,990}", message = "Video URL must be an HTTP(S) URL")
        String videoUrl,
        @Size(max = 30000) String content) {}
