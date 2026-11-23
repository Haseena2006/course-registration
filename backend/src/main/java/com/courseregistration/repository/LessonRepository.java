package com.courseregistration.repository;

import com.courseregistration.model.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByModuleIdOrderByLessonOrderAsc(Long moduleId);
    List<Lesson> findByModuleCourseIdOrderByModuleModuleOrderAscLessonOrderAsc(Long courseId);
    @Modifying
    @Query("delete from Lesson l where l.module.course.id = :courseId")
    void deleteByCourseId(@Param("courseId") Long courseId);
}
