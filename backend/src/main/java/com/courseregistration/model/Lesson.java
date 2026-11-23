package com.courseregistration.model;

import jakarta.persistence.*;

@Entity
@Table(name = "lessons", uniqueConstraints = @UniqueConstraint(
        name = "uk_module_lesson_order", columnNames = {"module_id", "lesson_order"}))
public class Lesson {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "module_id", nullable = false)
    private CourseModule module;

    @Column(name = "lesson_order", nullable = false)
    private int lessonOrder;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 4000)
    private String description;

    @Column(length = 1000)
    private String videoUrl;

    @Column(columnDefinition = "TEXT")
    private String content;

    protected Lesson() {}

    public Lesson(CourseModule module, int lessonOrder, String title, String description, String videoUrl) {
        this.module = module;
        this.lessonOrder = lessonOrder;
        this.title = title;
        this.description = description;
        this.videoUrl = videoUrl;
    }

    public Long getId() { return id; }
    public CourseModule getModule() { return module; }
    public int getLessonOrder() { return lessonOrder; }
    public void setLessonOrder(int lessonOrder) { this.lessonOrder = lessonOrder; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
