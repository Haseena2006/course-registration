package com.courseregistration.controller;

import com.courseregistration.dto.PublicStatsResponse;
import com.courseregistration.dto.ReviewResponse;
import com.courseregistration.model.CourseStatus;
import com.courseregistration.model.Role;
import com.courseregistration.repository.BookingRepository;
import com.courseregistration.repository.CourseRepository;
import com.courseregistration.repository.UserRepository;
import com.courseregistration.service.ReviewService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api")
public class PublicStatsController {
    private final CourseRepository courses;
    private final UserRepository users;
    private final BookingRepository bookings;
    private final ReviewService reviewService;

    public PublicStatsController(CourseRepository courses, UserRepository users, BookingRepository bookings,
                                 ReviewService reviewService) {
        this.courses = courses;
        this.users = users;
        this.bookings = bookings;
        this.reviewService = reviewService;
    }

    @GetMapping("/stats")
    public PublicStatsResponse stats() {
        List<String> categories = courses.findByStatusOrderByTitleAsc(CourseStatus.ACTIVE).stream()
                .map(course -> course.getCategory().toLowerCase()).distinct().toList();
        return new PublicStatsResponse(courses.countByStatus(CourseStatus.ACTIVE), categories.size(),
                users.countByRole(Role.STUDENT), bookings.countByStatusNot(
                com.courseregistration.model.BookingStatus.CANCELLED));
    }

    @GetMapping("/reviews/featured")
    public List<ReviewResponse> featuredReviews() {
        return reviewService.featured();
    }
}
