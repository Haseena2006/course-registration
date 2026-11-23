package com.courseregistration.dto;

import com.courseregistration.model.CourseStatus;
import jakarta.validation.constraints.NotNull;

public record CourseStatusRequest(@NotNull(message = "Status is required") CourseStatus status) {
}
