package com.courseregistration.repository;

import com.courseregistration.model.Booking;
import com.courseregistration.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    long countByCourseIdAndStatusNot(Long courseId, BookingStatus status);
    long countByStatus(BookingStatus status);
    long countByStatusNot(BookingStatus status);

    boolean existsByCourseId(Long courseId);

    Optional<Booking> findByStudentIdAndCourseId(Long studentId, Long courseId);

    @Query("select b from Booking b join fetch b.course where b.student.id = :studentId order by b.createdAt desc")
    List<Booking> findForStudent(@Param("studentId") Long studentId);

    @Query("select b from Booking b join fetch b.course join fetch b.student order by b.createdAt desc")
    List<Booking> findAllWithDetails();

    @Query("select b from Booking b join fetch b.course join fetch b.student where b.id = :id")
    Optional<Booking> findDetailById(@Param("id") Long id);

    /** Seats taken per course: every booking that is not cancelled holds a seat. */
    @Query("select b.course.id, count(b) from Booking b "
            + "where b.status <> com.courseregistration.model.BookingStatus.CANCELLED "
            + "group by b.course.id")
    List<Object[]> countActiveByCourse();
}
