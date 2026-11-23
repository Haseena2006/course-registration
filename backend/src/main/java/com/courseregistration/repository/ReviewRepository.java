package com.courseregistration.repository;

import com.courseregistration.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCourseIdAndVisibilityOrderByCreatedAtDesc(Long courseId, Review.Visibility visibility);
    List<Review> findAllByOrderByCreatedAtDesc();
    List<Review> findTop6ByVisibilityOrderByCreatedAtDesc(Review.Visibility visibility);
    Optional<Review> findByStudentIdAndCourseId(Long studentId, Long courseId);
    long countByCourseIdAndVisibility(Long courseId, Review.Visibility visibility);
    @Query("select avg(r.rating) from Review r where r.course.id = :courseId and r.visibility = :visibility")
    Double averageRating(@Param("courseId") Long courseId, @Param("visibility") Review.Visibility visibility);
    @Modifying
    @Query("delete from Review r where r.course.id = :courseId")
    void deleteByCourseId(@Param("courseId") Long courseId);
}
