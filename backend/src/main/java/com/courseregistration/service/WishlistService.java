package com.courseregistration.service;

import com.courseregistration.dto.WishlistResponse;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;
import com.courseregistration.model.User;
import com.courseregistration.model.WishlistItem;
import com.courseregistration.repository.BookingRepository;
import com.courseregistration.repository.CourseRepository;
import com.courseregistration.repository.UserRepository;
import com.courseregistration.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class WishlistService {
    private final WishlistRepository wishlists;
    private final UserRepository users;
    private final CourseRepository courses;
    private final BookingRepository bookings;

    public WishlistService(WishlistRepository wishlists, UserRepository users, CourseRepository courses,
                          BookingRepository bookings) {
        this.wishlists = wishlists;
        this.users = users;
        this.courses = courses;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public List<WishlistResponse> list(String email) {
        User user = user(email);
        return wishlists.findByStudentIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(item -> WishlistResponse.from(item, bookings.countByCourseIdAndStatusNot(
                        item.getCourse().getId(), com.courseregistration.model.BookingStatus.CANCELLED)))
                .toList();
    }

    @Transactional
    public WishlistResponse add(String email, Long courseId) {
        User user = user(email);
        Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found"));
        if (course.getStatus() != CourseStatus.ACTIVE) throw ApiException.notFound("Course not found");
        WishlistItem item = wishlists.findByStudentIdAndCourseId(user.getId(), courseId)
                .orElseGet(() -> wishlists.save(new WishlistItem(user, course)));
        long enrolled = bookings.countByCourseIdAndStatusNot(courseId,
                com.courseregistration.model.BookingStatus.CANCELLED);
        return WishlistResponse.from(item, enrolled);
    }

    @Transactional
    public void remove(String email, Long courseId) {
        User user = user(email);
        wishlists.findByStudentIdAndCourseId(user.getId(), courseId).ifPresent(wishlists::delete);
    }

    private User user(String email) {
        return users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
    }
}
