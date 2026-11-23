package com.courseregistration.controller;

import com.courseregistration.dto.*;
import com.courseregistration.model.Review;
import com.courseregistration.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ReviewController {
    private final ReviewService reviews;
    public ReviewController(ReviewService reviews) { this.reviews = reviews; }

    @GetMapping("/courses/{courseId}/reviews")
    public ReviewSummaryResponse forCourse(@PathVariable Long courseId) { return reviews.forCourse(courseId); }

    @PostMapping("/courses/{courseId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@PathVariable Long courseId, Authentication auth,
                                 @Valid @RequestBody ReviewRequest request) {
        return reviews.create(auth.getName(), courseId, request);
    }

    @GetMapping("/admin/reviews")
    public List<ReviewResponse> all() { return reviews.allForAdmin(); }

    @PatchMapping("/admin/reviews/{id}/visibility")
    public ReviewResponse moderate(@PathVariable Long id, @Valid @RequestBody VisibilityRequest request) {
        return reviews.moderate(id, request.visibility());
    }

    public record VisibilityRequest(@jakarta.validation.constraints.NotNull Review.Visibility visibility) {}
}
