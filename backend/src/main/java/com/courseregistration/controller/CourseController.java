package com.courseregistration.controller;

import com.courseregistration.dto.CourseRequest;
import com.courseregistration.dto.CourseResponse;
import com.courseregistration.dto.CoursePageResponse;
import com.courseregistration.dto.CourseStatusRequest;
import com.courseregistration.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CourseController {

    private final CourseService courses;

    public CourseController(CourseService courses) {
        this.courses = courses;
    }

    /** Public: active courses only. */
    @GetMapping("/courses")
    public List<CourseResponse> listActive() {
        return courses.listActive();
    }

    @GetMapping("/courses/catalog")
    public CoursePageResponse search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) Integer minWeeks,
            @RequestParam(required = false) Integer maxWeeks,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        if (page < 0 || size < 1 || size > 100 || (minWeeks != null && minWeeks < 1)
                || (maxWeeks != null && maxWeeks < 1)) {
            throw com.courseregistration.exception.ApiException.badRequest("Invalid catalogue pagination or duration filter");
        }
        return courses.search(q, category, level, minWeeks, maxWeeks, sort, page, size);
    }

    @GetMapping("/courses/categories")
    public List<String> categories() {
        return courses.categories();
    }

    /** Public for active courses; inactive courses are visible to admins only. */
    @GetMapping("/courses/{id}")
    public CourseResponse get(@PathVariable Long id, Authentication authentication) {
        boolean admin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return courses.get(id, admin);
    }

    /** Admin: every course including inactive ones. */
    @GetMapping("/admin/courses")
    public List<CourseResponse> listAll() {
        return courses.listAll();
    }

    @PostMapping("/courses")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse create(@Valid @RequestBody CourseRequest req) {
        return courses.create(req);
    }

    @PutMapping("/courses/{id}")
    public CourseResponse update(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return courses.update(id, req);
    }

    @PatchMapping("/courses/{id}/status")
    public CourseResponse setStatus(@PathVariable Long id, @Valid @RequestBody CourseStatusRequest req) {
        return courses.setStatus(id, req.status());
    }

    @DeleteMapping("/courses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        courses.delete(id);
    }
}
