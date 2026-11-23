package com.courseregistration.service;

import com.courseregistration.dto.BookingResponse;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.Booking;
import com.courseregistration.model.BookingStatus;
import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;
import com.courseregistration.model.User;
import com.courseregistration.repository.BookingRepository;
import com.courseregistration.repository.CourseRepository;
import com.courseregistration.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookings;
    private final CourseRepository courses;
    private final UserRepository users;

    public BookingService(BookingRepository bookings, CourseRepository courses, UserRepository users) {
        this.bookings = bookings;
        this.courses = courses;
        this.users = users;
    }

    @Transactional
    public BookingResponse enroll(String email, Long courseId) {
        User student = users.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        Course course = courses.findByIdForUpdate(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found"));
        if (course.getStatus() != CourseStatus.ACTIVE) {
            throw ApiException.badRequest("This course is not open for enrollment");
        }
        Booking existing = bookings.findByStudentIdAndCourseId(student.getId(), courseId).orElse(null);
        if (existing != null && existing.getStatus() != BookingStatus.CANCELLED) {
            throw ApiException.conflict("You are already enrolled in this course");
        }
        ensureSeat(course);
        Booking booking = existing != null ? existing : new Booking(student, course);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCreatedAt(Instant.now());
        return BookingResponse.forStudent(bookings.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> myBookings(String email) {
        User student = users.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        return bookings.findForStudent(student.getId()).stream().map(BookingResponse::forStudent).toList();
    }

    @Transactional
    public BookingResponse cancel(String email, Long bookingId) {
        User student = users.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        // Not found and not owned look identical so booking ids cannot be probed.
        Booking booking = bookings.findById(bookingId)
                .filter(b -> b.getStudent().getId().equals(student.getId()))
                .orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw ApiException.conflict("This booking is already cancelled");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw ApiException.conflict("Completed enrollments cannot be cancelled");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        return BookingResponse.forStudent(bookings.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> listAll() {
        return bookings.findAllWithDetails().stream().map(BookingResponse::forAdmin).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getForAdmin(Long id) {
        return BookingResponse.forAdmin(bookings.findDetailById(id)
                .orElseThrow(() -> ApiException.notFound("Booking not found")));
    }

    @Transactional
    public BookingResponse updateStatus(Long id, BookingStatus status) {
        Booking booking = bookings.findDetailById(id)
                .orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (booking.getStatus() == status) {
            return BookingResponse.forAdmin(booking);
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            // Re-activating a cancelled booking needs a free seat.
            Course course = courses.findByIdForUpdate(booking.getCourse().getId())
                    .orElseThrow(() -> ApiException.notFound("Course not found"));
            ensureSeat(course);
        }
        booking.setStatus(status);
        return BookingResponse.forAdmin(bookings.save(booking));
    }

    private void ensureSeat(Course course) {
        long taken = bookings.countByCourseIdAndStatusNot(course.getId(), BookingStatus.CANCELLED);
        if (taken >= course.getCapacity()) {
            throw ApiException.conflict("No seats are available for this course");
        }
    }
}
