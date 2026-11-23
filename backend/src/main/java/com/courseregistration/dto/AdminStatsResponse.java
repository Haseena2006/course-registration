package com.courseregistration.dto;

import java.util.List;

public record AdminStatsResponse(
        long totalStudents,
        long totalCourses,
        long activeCourses,
        long inactiveCourses,
        long totalEnrollments,
        long completedEnrollments,
        long pendingEnrollments,
        List<UserResponse> recentStudents,
        List<BookingResponse> recentEnrollments,
        List<CourseResponse> popularCourses,
        List<MonthlyEnrollment> enrollmentTrends
) {
    public record MonthlyEnrollment(String month, long enrollments) {}
}
