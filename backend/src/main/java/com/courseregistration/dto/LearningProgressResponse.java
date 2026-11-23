package com.courseregistration.dto;

import java.util.List;

public record LearningProgressResponse(Long courseId, int completedLessons, int totalLessons, int percentComplete,
                                       Long resumeLessonId, List<Long> completedLessonIds) {}
