package com.courseregistration.dto;

import com.courseregistration.model.Booking;
import com.courseregistration.model.BookingStatus;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;

/** student is only filled in for admin views, and only with name and email. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record BookingResponse(Long id, BookingStatus status, Instant createdAt, CourseSummary course,
                              StudentSummary student) {

    public record CourseSummary(Long id, String code, String title, String category, String instructor) {
    }

    public record StudentSummary(Long id, String fullName, String email) {
    }

    public static BookingResponse forStudent(Booking b) {
        return new BookingResponse(b.getId(), b.getStatus(), b.getCreatedAt(), summary(b), null);
    }

    public static BookingResponse forAdmin(Booking b) {
        var s = b.getStudent();
        return new BookingResponse(b.getId(), b.getStatus(), b.getCreatedAt(), summary(b),
                new StudentSummary(s.getId(), s.getFullName(), s.getEmail()));
    }

    private static CourseSummary summary(Booking b) {
        var c = b.getCourse();
        return new CourseSummary(c.getId(), c.getCode(), c.getTitle(), c.getCategory(), c.getInstructor());
    }
}
