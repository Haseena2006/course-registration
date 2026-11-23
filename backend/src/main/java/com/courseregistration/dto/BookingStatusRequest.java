package com.courseregistration.dto;

import com.courseregistration.model.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record BookingStatusRequest(@NotNull(message = "Status is required") BookingStatus status) {
}
