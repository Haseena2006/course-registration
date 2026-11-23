package com.courseregistration.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "wishlist_items", uniqueConstraints = @UniqueConstraint(
        name = "uk_wishlist_student_course", columnNames = {"student_id", "course_id"}))
public class WishlistItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected WishlistItem() {}
    public WishlistItem(User student, Course course) { this.student = student; this.course = course; }
    public Long getId() { return id; }
    public User getStudent() { return student; }
    public Course getCourse() { return course; }
    public Instant getCreatedAt() { return createdAt; }
}
