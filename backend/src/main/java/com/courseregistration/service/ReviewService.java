package com.courseregistration.service;

import com.courseregistration.dto.ReviewRequest;
import com.courseregistration.dto.ReviewResponse;
import com.courseregistration.dto.ReviewSummaryResponse;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.*;
import com.courseregistration.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ReviewService {
    private final ReviewRepository reviews;
    private final CourseRepository courses;
    private final BookingRepository bookings;
    private final UserRepository users;

    public ReviewService(ReviewRepository reviews, CourseRepository courses, BookingRepository bookings,
                        UserRepository users) {
        this.reviews = reviews;
        this.courses = courses;
        this.bookings = bookings;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public ReviewSummaryResponse forCourse(Long courseId) {
        if (!courses.existsById(courseId)) throw ApiException.notFound("Course not found");
        var visible = reviews.findByCourseIdAndVisibilityOrderByCreatedAtDesc(courseId, Review.Visibility.VISIBLE);
        Double average = reviews.averageRating(courseId, Review.Visibility.VISIBLE);
        return new ReviewSummaryResponse(average == null ? 0 : Math.round(average * 10.0) / 10.0,
                visible.size(), visible.stream().map(ReviewResponse::from).toList());
    }

    @Transactional
    public ReviewResponse create(String email, Long courseId, ReviewRequest request) {
        User student = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found"));
        Booking booking = bookings.findByStudentIdAndCourseId(student.getId(), courseId)
                .orElseThrow(() -> ApiException.forbidden("Enroll in this course before reviewing it"));
        if (booking.getStatus() != BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.COMPLETED) {
            throw ApiException.forbidden("Only enrolled students can review this course");
        }
        if (reviews.findByStudentIdAndCourseId(student.getId(), courseId).isPresent()) {
            throw ApiException.conflict("You have already reviewed this course");
        }
        return ReviewResponse.from(reviews.save(new Review(student, course, request.rating(), request.comment().trim())));
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> allForAdmin() {
        return reviews.findAllByOrderByCreatedAtDesc().stream().map(ReviewResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> featured() {
        return reviews.findTop6ByVisibilityOrderByCreatedAtDesc(Review.Visibility.VISIBLE).stream()
                .map(ReviewResponse::from).toList();
    }

    @Transactional
    public ReviewResponse moderate(Long id, Review.Visibility visibility) {
        Review review = reviews.findById(id).orElseThrow(() -> ApiException.notFound("Review not found"));
        review.setVisibility(visibility);
        return ReviewResponse.from(review);
    }
}
