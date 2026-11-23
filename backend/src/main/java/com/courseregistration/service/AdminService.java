package com.courseregistration.service;

import com.courseregistration.dto.*;
import com.courseregistration.model.*;
import com.courseregistration.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {
    private final UserRepository users;
    private final CourseRepository courses;
    private final BookingRepository bookings;
    private final CourseService courseService;

    public AdminService(UserRepository users, CourseRepository courses, BookingRepository bookings,
                        CourseService courseService) {
        this.users = users;
        this.courses = courses;
        this.bookings = bookings;
        this.courseService = courseService;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        List<Booking> allBookings = bookings.findAllWithDetails();
        List<CourseResponse> allCourses = courseService.listAll();
        List<AdminStatsResponse.MonthlyEnrollment> trends = monthlyTrends(allBookings);
        return new AdminStatsResponse(
                users.countByRole(Role.STUDENT),
                allCourses.size(),
                allCourses.stream().filter(c -> c.status() == CourseStatus.ACTIVE).count(),
                allCourses.stream().filter(c -> c.status() == CourseStatus.INACTIVE).count(),
                allBookings.size(),
                bookings.countByStatus(BookingStatus.COMPLETED),
                bookings.countByStatus(BookingStatus.PENDING),
                users.findByRoleOrderByCreatedAtDesc(Role.STUDENT, PageRequest.of(0, 5))
                        .stream().map(UserResponse::from).toList(),
                allBookings.stream().limit(5).map(BookingResponse::forAdmin).toList(),
                allCourses.stream().sorted(Comparator.comparingLong(CourseResponse::enrolledCount).reversed())
                        .limit(5).toList(),
                trends);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> students() {
        return users.findByRoleOrderByCreatedAtDesc(Role.STUDENT, PageRequest.of(0, 1000))
                .stream().map(UserResponse::from).toList();
    }

    private List<AdminStatsResponse.MonthlyEnrollment> monthlyTrends(List<Booking> allBookings) {
        YearMonth current = YearMonth.now(ZoneOffset.UTC);
        Map<YearMonth, Long> counts = allBookings.stream()
                .collect(Collectors.groupingBy(b -> YearMonth.from(b.getCreatedAt().atZone(ZoneOffset.UTC)), Collectors.counting()));
        List<AdminStatsResponse.MonthlyEnrollment> result = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth month = current.minusMonths(i);
            result.add(new AdminStatsResponse.MonthlyEnrollment(month.format(DateTimeFormatter.ofPattern("MMM yyyy")),
                    counts.getOrDefault(month, 0L)));
        }
        return result;
    }
}
