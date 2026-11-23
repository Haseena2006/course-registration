package com.courseregistration.repository;

import com.courseregistration.model.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseModuleRepository extends JpaRepository<CourseModule, Long> {
    List<CourseModule> findByCourseIdOrderByModuleOrderAsc(Long courseId);
    boolean existsByCourseId(Long courseId);
    @Modifying
    @Query("delete from CourseModule m where m.course.id = :courseId")
    void deleteByCourseId(@Param("courseId") Long courseId);
}
