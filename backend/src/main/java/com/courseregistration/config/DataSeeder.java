package com.courseregistration.config;

import com.courseregistration.model.*;
import com.courseregistration.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Creates the demo catalogue and enriches its generated curriculum without replacing custom admin content. */
@Component
public class DataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String[][] CATALOG = {
            {"Java Programming", "Java Foundations", "Object-Oriented Java", "Java Collections Deep Dive", "Modern Java Concurrency", "Building Production Java Services"},
            {"Python Programming", "Python Fundamentals", "Python for Automation", "Object-Oriented Python", "Python APIs with FastAPI", "Advanced Python Patterns"},
            {"Web Development", "HTML and CSS Essentials", "Modern JavaScript Development", "Responsive Web Design", "Full-Stack Web Foundations", "Accessible Web Applications"},
            {"React.js", "React Fundamentals", "State Management with React", "React and TypeScript", "Building Accessible React Apps", "Production React Architecture"},
            {"Spring Boot", "Spring Boot Essentials", "REST APIs with Spring Boot", "Spring Security and JWT", "Data Access with Spring Data JPA", "Production Spring Boot Services"},
            {"Data Structures and Algorithms", "Algorithmic Problem Solving", "Data Structures in Practice", "Trees and Graphs", "Dynamic Programming Patterns", "Interview Algorithms Workshop"},
            {"Database Management", "Database Design Foundations", "Relational Data Modeling", "Transactions and Indexing", "Database Administration Essentials", "Data Integrity and Performance"},
            {"SQL and PostgreSQL", "SQL Querying Essentials", "PostgreSQL for Developers", "Advanced SQL Analytics", "PostgreSQL Performance Tuning", "Reliable Database Migrations"},
            {"Data Analytics", "Data Analysis Foundations", "Analytics with Spreadsheets", "Business Intelligence Dashboards", "Data Storytelling", "Practical Analytics Projects"},
            {"Data Science", "Data Science Foundations", "Python for Data Science", "Exploratory Data Analysis", "Feature Engineering in Practice", "Applied Data Science Capstone"},
            {"Artificial Intelligence", "Artificial Intelligence Foundations", "Search and Planning Algorithms", "Building AI Applications", "Responsible AI Essentials", "Applied AI Systems"},
            {"Machine Learning", "Machine Learning Foundations", "Supervised Learning in Practice", "Unsupervised Learning Methods", "Model Evaluation and Deployment", "Applied Machine Learning Capstone"},
            {"Cybersecurity", "Cybersecurity Foundations", "Secure Software Development", "Network Security Essentials", "Identity and Access Management", "Security Operations Fundamentals"},
            {"Cloud Computing", "Cloud Computing Foundations", "Cloud Architecture Essentials", "Building Cloud-Native Applications", "Cloud Security and Governance", "Scalable Cloud Infrastructure"},
            {"DevOps", "DevOps Foundations", "Continuous Integration and Delivery", "Infrastructure as Code", "Containers and Kubernetes", "Observability for Production Systems"},
            {"Mobile App Development", "Mobile Development Foundations", "Android App Development", "iOS App Development Essentials", "Cross-Platform Mobile Apps", "Mobile App Release Engineering"},
            {"UI/UX Design", "User-Centered Design Foundations", "UX Research and Prototyping", "Interface Design Systems", "Accessibility in Product Design", "Portfolio-Ready Product Design"},
            {"Software Testing", "Software Testing Foundations", "Test Automation with Java", "API Testing in Practice", "Performance Testing Essentials", "Continuous Testing Strategies"},
            {"Business and Management", "Project Management Foundations", "Managing Product Teams", "Business Analysis Essentials", "Leadership and Team Communication", "Strategic Operations Management"},
            {"Digital Marketing", "Digital Marketing Foundations", "Content Strategy and SEO", "Social Media Campaigns", "Email Marketing Analytics", "Performance Marketing Essentials"}
    };
    private static final String[] INSTRUCTORS = {
            "Aarav Mehta", "Maya Iyer", "Nikhil Rao", "Ananya Shah", "Kabir Nair",
            "Ishita Sen", "Dev Patel", "Rhea Kapoor", "Arjun Menon", "Sara Thomas"
    };
    private static final String[] LEVELS = {"Beginner", "Intermediate", "Advanced"};
    private static final String[] THUMBNAILS = {
            "photo-1515879218367-8466d910aaa4", "photo-1526379095098-d400fd0bf935",
            "photo-1547658719-da2b51169166", "photo-1633356122544-f134324a6cee",
            "photo-1517694712202-14dd9538aa97", "photo-1509228468518-180dd4864904",
            "photo-1544383835-bda2bc66a55d", "photo-1544383835-bda2bc66a55d",
            "photo-1460925895917-afdab827c52f", "photo-1551288049-bebda4e38f71",
            "photo-1677442136019-21780ecad995", "photo-1555949963-ff9fe0c870eb",
            "photo-1550751827-4bd374c3f58b", "photo-1451187580459-43490279c0fa",
            "photo-1667372393119-3d4c48d07fc9", "photo-1512941937669-90a1b58e7e9",
            "photo-1561070791-2526d30994b5", "photo-1518770660439-4636190af475",
            "photo-1460925895917-afdab827c52f", "photo-1533750349088-cd871a92f312"
    };

    private final UserRepository users;
    private final CourseRepository courses;
    private final CourseModuleRepository modules;
    private final LessonRepository lessons;
    private final PasswordEncoder encoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;
    private final boolean seedCatalog;

    public DataSeeder(UserRepository users, CourseRepository courses, CourseModuleRepository modules,
                      LessonRepository lessons, PasswordEncoder encoder,
                      @Value("${app.admin.email:}") String adminEmail,
                      @Value("${app.admin.password:}") String adminPassword,
                      @Value("${app.admin.name:Administrator}") String adminName,
                      @Value("${app.seed.catalog-courses:true}") boolean seedCatalog) {
        this.users = users;
        this.courses = courses;
        this.modules = modules;
        this.lessons = lessons;
        this.encoder = encoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
        this.seedCatalog = seedCatalog;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!adminEmail.isBlank() && !adminPassword.isBlank()) {
            String email = adminEmail.trim().toLowerCase();
            if (!users.existsByEmail(email)) {
                users.save(new User(adminName, email, encoder.encode(adminPassword), Role.ADMIN));
                log.info("Created initial admin account {}", email);
            }
        }
        if (!seedCatalog) return;
        int index = 0;
        for (String[] category : CATALOG) {
            for (int i = 1; i <= 5; i++) {
                index++;
                String code = String.format("CH-%03d", index);
                Course course = courses.findByCodeIgnoreCase(code).orElse(null);
                if (course == null) course = createCourse(code, category, i - 1, index);
                course.setThumbnailUrl("/course-thumbnails/" + code.toLowerCase() + ".svg");
                course = courses.save(course);
                if (!modules.existsByCourseId(course.getId())) seedCurriculum(course);
                else enrichCurriculum(course);
            }
        }
        log.info("CourseHub catalogue seeding complete ({} canonical courses)", CATALOG.length * 5);
    }

    private Course createCourse(String code, String[] category, int position, int index) {
        Course c = new Course();
        c.setCode(code);
        c.setTitle(category[position + 1]);
        c.setCategory(category[0]);
        c.setInstructor(INSTRUCTORS[(index - 1) % INSTRUCTORS.length]);
        c.setDurationWeeks(4 + index % 9);
        c.setCapacity(25 + (index % 5) * 5);
        c.setLevel(LEVELS[(index - 1) % LEVELS.length]);
        c.setLanguage("English");
        c.setThumbnailUrl("/course-thumbnails/" + code.toLowerCase() + ".svg");
        c.setDescription("A practical, instructor-led path through " + category[0].toLowerCase()
                + ", with guided examples and applied exercises based on " + category[position + 1] + ".");
        c.setLearningOutcomes("Build practical skills in " + category[0].toLowerCase()
                + "; apply core concepts to a portfolio-ready project; evaluate and explain your solutions.");
        c.setPrerequisites((index - 1) % 3 == 0 ? "No prior experience required." : "Basic computer literacy and curiosity about the subject.");
        return c;
    }

    private void seedCurriculum(Course course) {
        List<String> topics = moduleTitles(course.getCategory());
        int moduleIndex = 0;
        for (String topic : topics) {
            moduleIndex++;
            CourseModule module = modules.save(new CourseModule(course, moduleIndex, topic,
                    "A guided learning path for " + topic.toLowerCase() + " in " + course.getTitle() + "."));
            for (int lessonOrder = 1; lessonOrder <= 3; lessonOrder++) {
                String title = lessonTitle(course.getCategory(), moduleIndex, lessonOrder);
                Lesson lesson = new Lesson(module, lessonOrder, title,
                        "Understand " + title.toLowerCase() + " with explanations, examples, and practice.", null);
                lesson.setContent(buildLessonContent(course, topic, title, lessonOrder));
                lessons.save(lesson);
            }
        }
    }

    private void enrichCurriculum(Course course) {
        List<CourseModule> existingModules = modules.findByCourseIdOrderByModuleOrderAsc(course.getId());
        List<String> canonicalTitles = moduleTitles(course.getCategory());
        for (int moduleIndex = 0; moduleIndex < existingModules.size(); moduleIndex++) {
            CourseModule module = existingModules.get(moduleIndex);
            boolean isGeneratedModule = module.getTitle().startsWith("Core concepts:")
                    || module.getTitle().startsWith("Applied practice:")
                    || module.getTitle().startsWith("Capstone project:");
            if (isGeneratedModule && moduleIndex < canonicalTitles.size()) {
                module.setTitle(canonicalTitles.get(moduleIndex));
                module.setDescription("A guided learning path for " + canonicalTitles.get(moduleIndex).toLowerCase()
                        + " in " + course.getTitle() + ".");
            }
            for (Lesson lesson : lessons.findByModuleIdOrderByLessonOrderAsc(module.getId())) {
                if (isGeneratedModule) {
                    String title = lessonTitle(course.getCategory(), moduleIndex + 1, lesson.getLessonOrder());
                    lesson.setTitle(title);
                    lesson.setDescription("Understand " + title.toLowerCase() + " with explanations, examples, and practice.");
                }
                if (lesson.getContent() == null || lesson.getContent().isBlank() || isGeneratedModule) {
                    lesson.setContent(buildLessonContent(course, module.getTitle(), lesson.getTitle(), lesson.getLessonOrder()));
                }
            }
        }
    }

    private List<String> moduleTitles(String category) {
        String value = category.toLowerCase();
        if (value.contains("java") || value.contains("spring"))
            return List.of("Java Foundations and Setup", "Java Syntax and Core Concepts", "Object-Oriented Programming");
        if (value.contains("python"))
            return List.of("Python Foundations", "Python Syntax and Data Structures", "Functions and Object-Oriented Python");
        if (value.contains("web") || value.contains("frontend"))
            return List.of("Web Foundations: HTML and CSS", "JavaScript and Browser Programming", "Responsive Web Projects");
        if (value.contains("react"))
            return List.of("React Foundations", "Components, State and Hooks", "Building a Complete React Application");
        if (value.contains("sql") || value.contains("database"))
            return List.of("Database and Relational Foundations", "SQL Queries and Data Operations", "Data Modeling and Performance");
        if (value.contains("analytics") || value.contains("data science"))
            return List.of("Data Foundations and Exploration", "Analysis, Visualization and Insights", "Applied Analytics Project");
        if (value.contains("cyber"))
            return List.of("Security Foundations", "Network and Application Security", "Risk, Monitoring and Response");
        if (value.contains("machine learning") || value.contains("artificial intelligence"))
            return List.of("AI and ML Foundations", "Models, Data and Evaluation", "Applied Intelligent Systems");
        return List.of("Foundations and Key Concepts", "Tools and Applied Techniques", "Practical Project and Review");
    }

    private String lessonTitle(String category, int module, int order) {
        String value = category.toLowerCase();
        if ((value.contains("java") || value.contains("spring")) && module == 1)
            return List.of("Introduction to Java", "Features of Java and Platform Independence", "JDK, JRE and JVM Explained").get(order - 1);
        if ((value.contains("java") || value.contains("spring")) && module == 2)
            return List.of("Variables and Data Types", "Operators and Expressions", "Conditional Statements and Loops").get(order - 1);
        if ((value.contains("java") || value.contains("spring")) && module == 3)
            return List.of("Classes and Objects", "Constructors and Encapsulation", "Inheritance and Polymorphism").get(order - 1);
        if (value.contains("python") && module == 1)
            return List.of("Introduction to Python", "Installing Python and Running a Script", "Variables and Built-in Data Types").get(order - 1);
        if (value.contains("python") && module == 2)
            return List.of("Strings, Lists and Tuples", "Dictionaries and Sets", "Conditions and Loops").get(order - 1);
        if (value.contains("python") && module == 3)
            return List.of("Functions and Parameters", "Modules and Error Handling", "Classes and Objects in Python").get(order - 1);
        return switch (order) {
            case 1 -> "Introduction and Learning Objectives";
            case 2 -> "Core Concepts with a Guided Example";
            default -> "Practical Exercise and Knowledge Check";
        };
    }

    private String buildLessonContent(Course course, String module, String lessonTitle, int order) {
        String subject = course.getTitle();
        String category = course.getCategory();
        StringBuilder content = new StringBuilder();
        content.append("# What you will learn\n")
                .append("In this lesson: ").append(lessonTitle).append(". You will be able to explain the key ideas behind ").append(subject)
                .append(", identify where they are useful, and apply them in a small practical task.\n\n")
                .append("# Introduction\n")
                .append(subject).append(" is part of ").append(category)
                .append(". A strong foundation comes from understanding not only the terminology, but also why a concept exists and when to use it. In this lesson, we connect the idea to a realistic development or workplace scenario.\n\n")
                .append("# Core explanation\n")
                .append("Start by breaking the topic into smaller parts. First, identify the input or problem. Next, understand the rule or process that transforms it. Finally, inspect the output and verify that it meets the expected result. This way of thinking makes complex topics easier to learn and debug.\n\n")
                .append("## 1. Understand the purpose\n")
                .append("Before using a tool or technique, ask what problem it solves. In a real project, the best solution is usually the one that is clear, maintainable, secure, and appropriate for the size of the problem.\n\n")
                .append("## 2. Follow a repeatable workflow\n")
                .append("- Read the requirement carefully.\n- Identify the important concepts and constraints.\n- Work through a small example.\n- Test normal cases and edge cases.\n- Explain why the result is correct.\n\n")
                .append("# Practical example\n");
        if (category.toLowerCase().contains("java") || subject.toLowerCase().contains("java") || category.toLowerCase().contains("spring")) {
            content.append("```java\npublic class LearningExample {\n    public static void main(String[] args) {\n        String topic = \"").append(subject.replace("\"", "")).append("\";\n        System.out.println(\"Learning: \" + topic);\n    }\n}\n```\n\n")
                    .append("The `main` method is the entry point of this small Java program. A variable stores the topic name, and `System.out.println` displays a readable result. Run the example, change the value, and observe how the output changes.\n\n");
        } else if (category.toLowerCase().contains("python") || subject.toLowerCase().contains("python")) {
            content.append("```python\ntopic = \"").append(subject.replace("\"", "")).append("\"\nprint(f\"Learning: {topic}\")\n```\n\n")
                    .append("The variable stores a value and the print function displays it. Try changing the topic value and running the code again.\n\n");
        } else if (category.toLowerCase().contains("sql") || category.toLowerCase().contains("database")) {
            content.append("```sql\nSELECT course_title, category\nFROM courses\nWHERE category = '").append(category.replace("'", "''")).append("'\nORDER BY course_title;\n```\n\n")
                    .append("This query selects only the columns needed, filters rows with WHERE, and sorts the result. In a real database, confirm that the filter column is indexed when the table becomes large.\n\n");
        } else {
            content.append("Example scenario: imagine a team building a small feature related to ").append(subject)
                    .append(". The team first writes down the expected behaviour, creates a small working example, checks the result, and then improves the solution based on feedback.\n\n");
        }
        content.append("# Real-world application\n")
                .append("A practical team uses this knowledge while planning, implementing, reviewing, and maintaining a product. For example, when a requirement changes, you should be able to identify which part of the solution is affected, update it carefully, and run tests to make sure existing behaviour still works.\n\n")
                .append("# Important points\n")
                .append("- Understand the reason behind the concept instead of memorising a definition.\n- Practise with a small example before moving to a larger task.\n- Use clear names and keep the solution easy to maintain.\n- Verify the result with expected and unexpected inputs.\n\n")
                .append("# Quick practice\n")
                .append("1. Explain the main idea of this lesson in your own words.\n2. Give one real-world situation where this concept would be useful.\n3. Create or describe a small example and explain its output.\n\n")
                .append("# Lesson summary\n")
                .append("You explored ").append(module.toLowerCase()).append(" as it relates to ").append(subject)
                .append(". Review the practical example, answer the practice questions, and then continue to the next lesson when you are comfortable with the ideas.");
        return content.toString();
    }

}
