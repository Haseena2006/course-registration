package com.courseregistration.repository;

import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByStatusOrderByTitleAsc(CourseStatus status);

    boolean existsByCodeIgnoreCase(String code);
    long countByStatus(CourseStatus status);
    long countByCodeStartingWith(String prefix);

    Optional<Course> findByCodeIgnoreCase(String code);

    /** Row lock so two students cannot take the last seat at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Course c where c.id = :id")
    Optional<Course> findByIdForUpdate(@Param("id") Long id);
}
