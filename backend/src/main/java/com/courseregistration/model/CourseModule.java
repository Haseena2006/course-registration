package com.courseregistration.model;

import jakarta.persistence.*;

@Entity
@Table(name = "course_modules", uniqueConstraints = @UniqueConstraint(
        name = "uk_course_module_order", columnNames = {"course_id", "module_order"}))
public class CourseModule {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "module_order", nullable = false)
    private int moduleOrder;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 2000)
    private String description;

    protected CourseModule() {}

    public CourseModule(Course course, int moduleOrder, String title, String description) {
        this.course = course;
        this.moduleOrder = moduleOrder;
        this.title = title;
        this.description = description;
    }

    public Long getId() { return id; }
    public Course getCourse() { return course; }
    public int getModuleOrder() { return moduleOrder; }
    public void setModuleOrder(int moduleOrder) { this.moduleOrder = moduleOrder; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
