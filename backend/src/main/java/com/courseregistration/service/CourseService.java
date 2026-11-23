package com.courseregistration.service;

import com.courseregistration.dto.CourseRequest;
import com.courseregistration.dto.CourseResponse;
import com.courseregistration.dto.CoursePageResponse;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.BookingStatus;
import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;
import com.courseregistration.repository.BookingRepository;
import com.courseregistration.repository.CourseRepository;
import com.courseregistration.repository.CourseModuleRepository;
import com.courseregistration.repository.LessonRepository;
import com.courseregistration.repository.WishlistRepository;
import com.courseregistration.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Comparator;
import java.util.Locale;

@Service
public class CourseService {

    private final CourseRepository courses;
    private final BookingRepository bookings;
    private final CourseModuleRepository modules;
    private final LessonRepository lessons;
    private final WishlistRepository wishlists;
    private final ReviewRepository reviews;

    public CourseService(CourseRepository courses, BookingRepository bookings, CourseModuleRepository modules,
                         LessonRepository lessons, WishlistRepository wishlists, ReviewRepository reviews) {
        this.courses = courses;
        this.bookings = bookings;
        this.modules = modules;
        this.lessons = lessons;
        this.wishlists = wishlists;
        this.reviews = reviews;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> listActive() {
        return toResponses(courses.findByStatusOrderByTitleAsc(CourseStatus.ACTIVE));
    }

    @Transactional(readOnly = true)
    public CoursePageResponse search(String query, String category, String level, Integer minWeeks,
                                    Integer maxWeeks, String sort, int page, int size) {
        List<CourseResponse> filtered = listActive().stream()
                .filter(c -> query == null || query.isBlank()
                        || (c.title() + " " + c.code() + " " + c.instructor() + " " + c.category())
                        .toLowerCase(Locale.ROOT).contains(query.trim().toLowerCase(Locale.ROOT)))
                .filter(c -> category == null || category.isBlank() || c.category().equalsIgnoreCase(category.trim()))
                .filter(c -> level == null || level.isBlank() || c.level().equalsIgnoreCase(level.trim()))
                .filter(c -> minWeeks == null || c.durationWeeks() >= minWeeks)
                .filter(c -> maxWeeks == null || c.durationWeeks() <= maxWeeks)
                .sorted(comparator(sort)).toList();
        int start = (int) Math.min((long) page * size, filtered.size());
        int end = Math.min(start + size, filtered.size());
        int totalPages = (int) Math.ceil(filtered.size() / (double) size);
        return new CoursePageResponse(filtered.subList(start, end), page, size, filtered.size(), totalPages);
    }

    @Transactional(readOnly = true)
    public List<String> categories() {
        return courses.findByStatusOrderByTitleAsc(CourseStatus.ACTIVE).stream()
                .map(Course::getCategory).distinct().sorted(String.CASE_INSENSITIVE_ORDER).toList();
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> listAll() {
        return toResponses(courses.findAll().stream()
                .sorted((a, b) -> a.getTitle().compareToIgnoreCase(b.getTitle())).toList());
    }

    @Transactional(readOnly = true)
    public CourseResponse get(Long id, boolean admin) {
        Course c = find(id);
        if (!admin && c.getStatus() != CourseStatus.ACTIVE) {
            throw ApiException.notFound("Course not found");
        }
        return CourseResponse.from(c, bookings.countByCourseIdAndStatusNot(id, BookingStatus.CANCELLED));
    }

    @Transactional
    public CourseResponse create(CourseRequest req) {
        String code = req.code().trim();
        if (courses.existsByCodeIgnoreCase(code)) {
            throw ApiException.conflict("A course with code " + code + " already exists");
        }
        Course c = new Course();
        apply(c, req);
        return CourseResponse.from(courses.save(c), 0);
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest req) {
        Course c = courses.findByIdForUpdate(id).orElseThrow(() -> ApiException.notFound("Course not found"));
        String code = req.code().trim();
        courses.findByCodeIgnoreCase(code).filter(other -> !other.getId().equals(id)).ifPresent(other -> {
            throw ApiException.conflict("A course with code " + code + " already exists");
        });
        long enrolled = bookings.countByCourseIdAndStatusNot(id, BookingStatus.CANCELLED);
        if (req.capacity() < enrolled) {
            throw ApiException.badRequest("Capacity cannot be lower than the " + enrolled + " seats already booked");
        }
        apply(c, req);
        return CourseResponse.from(courses.save(c), enrolled);
    }

    @Transactional
    public CourseResponse setStatus(Long id, CourseStatus status) {
        Course c = find(id);
        c.setStatus(status);
        return CourseResponse.from(courses.save(c),
                bookings.countByCourseIdAndStatusNot(id, BookingStatus.CANCELLED));
    }

    @Transactional
    public void delete(Long id) {
        Course c = find(id);
        if (bookings.existsByCourseId(id)) {
            throw ApiException.conflict("This course has bookings. Set it to INACTIVE instead of deleting it.");
        }
        lessons.deleteByCourseId(id);
        modules.deleteByCourseId(id);
        wishlists.deleteByCourseId(id);
        reviews.deleteByCourseId(id);
        courses.delete(c);
    }

    private Course find(Long id) {
        return courses.findById(id).orElseThrow(() -> ApiException.notFound("Course not found"));
    }

    private void apply(Course c, CourseRequest req) {
        c.setCode(req.code().trim());
        c.setTitle(req.title().trim());
        c.setDescription(req.description().trim());
        c.setCategory(req.category().trim());
        c.setInstructor(req.instructor().trim());
        c.setDurationWeeks(req.durationWeeks());
        c.setLevel(req.level() == null || req.level().isBlank() ? "Beginner" : req.level());
        c.setThumbnailUrl(blankToNull(req.thumbnailUrl()));
        c.setLearningOutcomes(blankToNull(req.learningOutcomes()));
        c.setPrerequisites(blankToNull(req.prerequisites()));
        c.setLanguage(req.language() == null || req.language().isBlank() ? "English" : req.language().trim());
        c.setCapacity(req.capacity());
        c.setStatus(req.status() == null ? CourseStatus.ACTIVE : req.status());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Comparator<CourseResponse> comparator(String sort) {
        if ("popular".equalsIgnoreCase(sort)) {
            return Comparator.comparingLong(CourseResponse::enrolledCount).reversed()
                    .thenComparing(CourseResponse::title, String.CASE_INSENSITIVE_ORDER);
        }
        if ("name".equalsIgnoreCase(sort)) {
            return Comparator.comparing(CourseResponse::title, String.CASE_INSENSITIVE_ORDER);
        }
        return Comparator.comparing(CourseResponse::id).reversed();
    }

    private List<CourseResponse> toResponses(List<Course> list) {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : bookings.countActiveByCourse()) {
            counts.put((Long) row[0], (Long) row[1]);
        }
        return list.stream().map(c -> CourseResponse.from(c, counts.getOrDefault(c.getId(), 0L))).toList();
    }
}
