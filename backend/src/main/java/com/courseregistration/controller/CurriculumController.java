package com.courseregistration.controller;

import com.courseregistration.dto.*;
import com.courseregistration.model.CourseModule;
import com.courseregistration.model.Lesson;
import com.courseregistration.service.CurriculumService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CurriculumController {
    private final CurriculumService curriculum;
    public CurriculumController(CurriculumService curriculum) { this.curriculum = curriculum; }

    @GetMapping("/courses/{courseId}/curriculum")
    public CurriculumResponse curriculum(@PathVariable Long courseId, Authentication auth) {
        boolean admin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return curriculum.curriculum(courseId, auth == null ? null : auth.getName(), admin);
    }

    @PostMapping("/admin/courses/{courseId}/modules")
    @ResponseStatus(HttpStatus.CREATED)
    public ModuleView createModule(@PathVariable Long courseId, @Valid @RequestBody ModuleRequest request) {
        return ModuleView.from(curriculum.createModule(courseId, request));
    }

    @PutMapping("/admin/modules/{id}")
    public ModuleView updateModule(@PathVariable Long id, @Valid @RequestBody ModuleRequest request) {
        return ModuleView.from(curriculum.updateModule(id, request));
    }

    @DeleteMapping("/admin/modules/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteModule(@PathVariable Long id) { curriculum.deleteModule(id); }

    @PostMapping("/admin/modules/{moduleId}/lessons")
    @ResponseStatus(HttpStatus.CREATED)
    public LessonView createLesson(@PathVariable Long moduleId, @Valid @RequestBody LessonRequest request) {
        return LessonView.from(curriculum.createLesson(moduleId, request));
    }

    @PutMapping("/admin/lessons/{id}")
    public LessonView updateLesson(@PathVariable Long id, @Valid @RequestBody LessonRequest request) {
        return LessonView.from(curriculum.updateLesson(id, request));
    }

    @DeleteMapping("/admin/lessons/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLesson(@PathVariable Long id) { curriculum.deleteLesson(id); }

    @PutMapping("/learning/lessons/{lessonId}/complete")
    public LearningProgressResponse complete(@PathVariable Long lessonId, Authentication auth) {
        return curriculum.complete(auth.getName(), lessonId);
    }

    @GetMapping("/learning/courses/{courseId}/progress")
    public LearningProgressResponse progress(@PathVariable Long courseId, Authentication auth) {
        return curriculum.progress(auth.getName(), courseId);
    }

    public record ModuleView(Long id, int moduleOrder, String title, String description) {
        static ModuleView from(CourseModule module) {
            return new ModuleView(module.getId(), module.getModuleOrder(), module.getTitle(), module.getDescription());
        }
    }
    public record LessonView(Long id, int lessonOrder, String title, String description, String videoUrl, String content) {
        static LessonView from(Lesson lesson) {
            return new LessonView(lesson.getId(), lesson.getLessonOrder(), lesson.getTitle(), lesson.getDescription(),
                    lesson.getVideoUrl(), lesson.getContent());
        }
    }
}
