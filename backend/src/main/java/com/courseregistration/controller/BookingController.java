package com.courseregistration.controller;

import com.courseregistration.dto.BookingResponse;
import com.courseregistration.dto.BookingStatusRequest;
import com.courseregistration.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookings;

    public BookingController(BookingService bookings) {
        this.bookings = bookings;
    }

    // ---- Student (role STUDENT, enforced in SecurityConfig) ----

    @PostMapping("/bookings/{courseId}")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse enroll(@PathVariable Long courseId, Authentication auth) {
        return bookings.enroll(auth.getName(), courseId);
    }

    @GetMapping("/bookings/my-bookings")
    public List<BookingResponse> myBookings(Authentication auth) {
        return bookings.myBookings(auth.getName());
    }

    @PatchMapping("/bookings/{bookingId}/cancel")
    public BookingResponse cancel(@PathVariable Long bookingId, Authentication auth) {
        return bookings.cancel(auth.getName(), bookingId);
    }

    // ---- Admin (role ADMIN, enforced in SecurityConfig) ----

    @GetMapping("/admin/bookings")
    public List<BookingResponse> listAll() {
        return bookings.listAll();
    }

    @GetMapping("/admin/bookings/{id}")
    public BookingResponse getOne(@PathVariable Long id) {
        return bookings.getForAdmin(id);
    }

    @PatchMapping("/admin/bookings/{id}/status")
    public BookingResponse updateStatus(@PathVariable Long id, @Valid @RequestBody BookingStatusRequest req) {
        return bookings.updateStatus(id, req.status());
    }
}
