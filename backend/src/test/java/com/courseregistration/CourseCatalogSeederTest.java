package com.courseregistration;

import com.courseregistration.config.DataSeeder;
import com.courseregistration.model.Course;
import com.courseregistration.model.CourseStatus;
import com.courseregistration.repository.CourseModuleRepository;
import com.courseregistration.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(properties = "app.seed.catalog-courses=true")
@ActiveProfiles("test")
class CourseCatalogSeederTest {
    @Autowired DataSeeder seeder;
    @Autowired CourseRepository courses;
    @Autowired CourseModuleRepository modules;

    @Test
    @Transactional
    void canonicalCatalogHasTwentyCategoriesAndSeedingIsIdempotent() {
        ApplicationArguments args = new DefaultApplicationArguments();
        seeder.run(args);
        seeder.run(args);

        assertEquals(100, courses.countByCodeStartingWith("CH-"));
        var catalog = courses.findByStatusOrderByTitleAsc(CourseStatus.ACTIVE).stream()
                .filter(course -> course.getCode().startsWith("CH-"))
                .toList();
        Set<String> categories = catalog.stream().map(Course::getCategory).collect(Collectors.toSet());
        assertEquals(Set.of("Java Programming", "Python Programming", "Web Development", "React.js",
                "Spring Boot", "Data Structures and Algorithms", "Database Management", "SQL and PostgreSQL",
                "Data Analytics", "Data Science", "Artificial Intelligence", "Machine Learning",
                "Cybersecurity", "Cloud Computing", "DevOps", "Mobile App Development", "UI/UX Design",
                "Software Testing", "Business and Management", "Digital Marketing"), categories);
        for (String category : categories) {
            assertEquals(5, catalog.stream().filter(course -> course.getCategory().equals(category)).count());
        }
        assertEquals(300, modules.findAll().stream()
                .filter(module -> module.getCourse().getCode().startsWith("CH-")).count());
    }
}
