package com.courseregistration.dto;

import java.util.List;

public record CurriculumResponse(List<ModuleView> modules) {
    public record ModuleView(Long id, int moduleOrder, String title, String description, List<LessonView> lessons) {}
    public record LessonView(Long id, int lessonOrder, String title, String description, String videoUrl, String content) {}
}
