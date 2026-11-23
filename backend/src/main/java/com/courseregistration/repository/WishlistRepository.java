package com.courseregistration.repository;

import com.courseregistration.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    Optional<WishlistItem> findByStudentIdAndCourseId(Long studentId, Long courseId);
    @Modifying
    @Query("delete from WishlistItem w where w.course.id = :courseId")
    void deleteByCourseId(@Param("courseId") Long courseId);
}
