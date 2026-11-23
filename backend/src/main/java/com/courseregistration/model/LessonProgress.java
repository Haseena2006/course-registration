package com.courseregistration.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lesson_progress", uniqueConstraints = @UniqueConstraint(
        name = "uk_progress_student_lesson", columnNames = {"student_id", "lesson_id"}))
public class LessonProgress {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false)
    private Lesson lesson;

    @Column(nullable = false)
    private Instant completedAt = Instant.now();

    protected LessonProgress() {}
    public LessonProgress(User student, Lesson lesson) { this.student = student; this.lesson = lesson; }
    public Long getId() { return id; }
    public User getStudent() { return student; }
    public Lesson getLesson() { return lesson; }
    public Instant getCompletedAt() { return completedAt; }
}
