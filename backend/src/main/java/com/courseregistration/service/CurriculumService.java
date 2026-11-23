package com.courseregistration.service;

import com.courseregistration.dto.*;
import com.courseregistration.exception.ApiException;
import com.courseregistration.model.*;
import com.courseregistration.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class CurriculumService {
    private final CourseRepository courses;
    private final CourseModuleRepository modules;
    private final LessonRepository lessons;
    private final LessonProgressRepository progress;
    private final BookingRepository bookings;
    private final UserRepository users;

    public CurriculumService(CourseRepository courses, CourseModuleRepository modules, LessonRepository lessons,
                             LessonProgressRepository progress, BookingRepository bookings, UserRepository users) {
        this.courses = courses;
        this.modules = modules;
        this.lessons = lessons;
        this.progress = progress;
        this.bookings = bookings;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public CurriculumResponse curriculum(Long courseId, String email, boolean admin) {
        Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found"));
        boolean enrolled = !admin && email != null && isEnrolled(email, courseId);
        if (!admin && course.getStatus() != CourseStatus.ACTIVE && !enrolled) {
            throw ApiException.notFound("Course not found");
        }
        List<CurriculumResponse.ModuleView> result = modules.findByCourseIdOrderByModuleOrderAsc(courseId).stream()
                .map(module -> new CurriculumResponse.ModuleView(module.getId(), module.getModuleOrder(),
                        module.getTitle(), module.getDescription(),
                        lessons.findByModuleIdOrderByLessonOrderAsc(module.getId()).stream()
                                .map(lesson -> new CurriculumResponse.LessonView(lesson.getId(), lesson.getLessonOrder(),
                                        lesson.getTitle(), lesson.getDescription(),
                                        admin || enrolled ? lesson.getVideoUrl() : null,
                                        admin || enrolled ? lesson.getContent() : null)).toList()))
                .toList();
        return new CurriculumResponse(result);
    }

    @Transactional
    public CourseModule createModule(Long courseId, ModuleRequest request) {
        Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found"));
        return modules.save(new CourseModule(course, request.moduleOrder(), request.title().trim(), request.description()));
    }

    @Transactional
    public CourseModule updateModule(Long id, ModuleRequest request) {
        CourseModule module = modules.findById(id).orElseThrow(() -> ApiException.notFound("Module not found"));
        module.setModuleOrder(request.moduleOrder());
        module.setTitle(request.title().trim());
        module.setDescription(request.description());
        return module;
    }

    @Transactional
    public void deleteModule(Long id) {
        CourseModule module = modules.findById(id).orElseThrow(() -> ApiException.notFound("Module not found"));
        if (!lessons.findByModuleIdOrderByLessonOrderAsc(id).isEmpty()) {
            throw ApiException.conflict("Remove module lessons before deleting the module");
        }
        modules.delete(module);
    }

    @Transactional
    public Lesson createLesson(Long moduleId, LessonRequest request) {
        CourseModule module = modules.findById(moduleId).orElseThrow(() -> ApiException.notFound("Module not found"));
        Lesson saved = lessons.save(new Lesson(module, request.lessonOrder(), request.title().trim(), request.description(),
                blankToNull(request.videoUrl())));
        saved.setContent(request.content());
        return saved;
    }

    @Transactional
    public Lesson updateLesson(Long id, LessonRequest request) {
        Lesson lesson = lessons.findById(id).orElseThrow(() -> ApiException.notFound("Lesson not found"));
        lesson.setLessonOrder(request.lessonOrder());
        lesson.setTitle(request.title().trim());
        lesson.setDescription(request.description());
        lesson.setVideoUrl(blankToNull(request.videoUrl()));
        lesson.setContent(request.content());
        return lesson;
    }

    @Transactional
    public void deleteLesson(Long id) {
        lessons.delete(lessons.findById(id).orElseThrow(() -> ApiException.notFound("Lesson not found")));
    }

    @Transactional
    public LearningProgressResponse complete(String email, Long lessonId) {
        Lesson lesson = lessons.findById(lessonId).orElseThrow(() -> ApiException.notFound("Lesson not found"));
        Long courseId = lesson.getModule().getCourse().getId();
        if (!isEnrolled(email, courseId)) throw ApiException.forbidden("Enroll in this course to access its lessons");
        User student = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        progress.findByStudentIdAndLessonId(student.getId(), lessonId)
                .orElseGet(() -> progress.save(new LessonProgress(student, lesson)));
        List<Lesson> allLessons = lessons.findByModuleCourseIdOrderByModuleModuleOrderAscLessonOrderAsc(courseId);
        List<LessonProgress> completed = progress.findByStudentIdAndLessonModuleCourseId(student.getId(), courseId);
        List<Long> completedIds = completed.stream().map(p -> p.getLesson().getId()).toList();
        if (!allLessons.isEmpty() && completedIds.size() >= allLessons.size()) {
            bookings.findByStudentIdAndCourseId(student.getId(), courseId).ifPresent(b -> {
                if (b.getStatus() == BookingStatus.CONFIRMED) b.setStatus(BookingStatus.COMPLETED);
            });
        }
        return response(courseId, allLessons, completedIds);
    }

    @Transactional(readOnly = true)
    public LearningProgressResponse progress(String email, Long courseId) {
        if (!isEnrolled(email, courseId)) throw ApiException.forbidden("Enroll in this course to access learning progress");
        User student = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        List<Lesson> allLessons = lessons.findByModuleCourseIdOrderByModuleModuleOrderAscLessonOrderAsc(courseId);
        List<Long> completedIds = progress.findByStudentIdAndLessonModuleCourseId(student.getId(), courseId)
                .stream().map(p -> p.getLesson().getId()).toList();
        return response(courseId, allLessons, completedIds);
    }

    private LearningProgressResponse response(Long courseId, List<Lesson> allLessons, List<Long> completedIds) {
        int total = allLessons.size();
        Long resume = allLessons.stream().map(Lesson::getId).filter(id -> !completedIds.contains(id)).findFirst().orElse(null);
        return new LearningProgressResponse(courseId, completedIds.size(), total,
                total == 0 ? 0 : (int) Math.round(completedIds.size() * 100.0 / total), resume, completedIds);
    }

    private boolean isEnrolled(String email, Long courseId) {
        User student = users.findByEmail(email).orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        return bookings.findByStudentIdAndCourseId(student.getId(), courseId)
                .map(b -> b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED)
                .orElse(false);
    }

    private static String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
