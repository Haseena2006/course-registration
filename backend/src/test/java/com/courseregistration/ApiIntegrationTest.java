package com.courseregistration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String adminToken() throws Exception {
        return login("/api/auth/admin/login", "admin@test.local", "AdminPass123");
    }

    private String login(String path, String email, String password) throws Exception {
        MvcResult r = mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk()).andReturn();
        return json.readTree(r.getResponse().getContentAsString()).get("token").asText();
    }

    private String registerAndLogin() throws Exception {
        String email = "s" + UUID.randomUUID().toString().substring(0, 8) + "@test.local";
        mvc.perform(post("/api/auth/register/student").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Test Student\",\"email\":\"" + email + "\",\"password\":\"Passw0rdOK\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.password").doesNotExist());
        return login("/api/auth/student/login", email, "Passw0rdOK");
    }

    private long createCourse(String adminToken, int capacity) throws Exception {
        String code = "T" + UUID.randomUUID().toString().substring(0, 6);
        MvcResult r = mvc.perform(post("/api/courses").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"" + code + "\",\"title\":\"Test Course\",\"description\":\"Desc\","
                                + "\"category\":\"Web\",\"instructor\":\"Dr X\",\"durationWeeks\":4,\"capacity\":" + capacity + "}"))
                .andExpect(status().isCreated()).andReturn();
        return json.readTree(r.getResponse().getContentAsString()).get("id").asLong();
    }

    @Test
    void registrationValidatesInput() throws Exception {
        mvc.perform(post("/api/auth/register/student").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"\",\"email\":\"bad\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        String body = "{\"fullName\":\"Dup\",\"email\":\"dup@test.local\",\"password\":\"Passw0rdOK\"}";
        mvc.perform(post("/api/auth/register/student").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/auth/register/student").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void wrongPasswordAndWrongRoleLoginsAreRejected() throws Exception {
        mvc.perform(post("/api/auth/admin/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@test.local\",\"password\":\"nope\"}"))
                .andExpect(status().isUnauthorized());
        // an admin cannot use the student login and vice versa
        mvc.perform(post("/api/auth/student/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@test.local\",\"password\":\"AdminPass123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedRoutesRequireAuthenticationAndCorrectRole() throws Exception {
        mvc.perform(get("/api/bookings/my-bookings")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/bookings")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/bookings/my-bookings").header("Authorization", "Bearer garbage"))
                .andExpect(status().isUnauthorized());

        String student = registerAndLogin();
        mvc.perform(get("/api/admin/bookings").header("Authorization", "Bearer " + student))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/courses").header("Authorization", "Bearer " + student)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());

        String admin = adminToken();
        mvc.perform(post("/api/bookings/1").header("Authorization", "Bearer " + admin))
                .andExpect(status().isForbidden());
    }

    @Test
    void publicCourseListWorksWithoutToken() throws Exception {
        mvc.perform(get("/api/courses")).andExpect(status().isOk());
        mvc.perform(get("/api/stats")).andExpect(status().isOk()).andExpect(jsonPath("$.activeCourses").isNumber());
        mvc.perform(get("/api/reviews/featured")).andExpect(status().isOk());
    }

    @Test
    void adminCourseCrudAndStatusFlow() throws Exception {
        String admin = adminToken();
        long id = createCourse(admin, 5);

        mvc.perform(get("/api/courses/" + id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.availableSeats").value(5));

        mvc.perform(put("/api/courses/" + id).header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"UPD" + id + "\",\"title\":\"Updated\",\"description\":\"D\","
                                + "\"category\":\"Data\",\"instructor\":\"I\",\"durationWeeks\":6,\"capacity\":8}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Updated"));

        mvc.perform(patch("/api/courses/" + id + "/status").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"INACTIVE\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("INACTIVE"));

        // inactive: hidden from the public, visible to admin
        mvc.perform(get("/api/courses/" + id)).andExpect(status().isNotFound());
        mvc.perform(get("/api/courses/" + id).header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk());

        mvc.perform(delete("/api/courses/" + id).header("Authorization", "Bearer " + admin))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/courses/" + id).header("Authorization", "Bearer " + admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void courseValidationRejectsBadData() throws Exception {
        mvc.perform(post("/api/courses").header("Authorization", "Bearer " + adminToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"\",\"title\":\"\",\"capacity\":0}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void studentBookingLifecycleAndOwnership() throws Exception {
        String admin = adminToken();
        long courseId = createCourse(admin, 1);
        String alice = registerAndLogin();
        String bob = registerAndLogin();

        MvcResult booked = mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + alice))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("CONFIRMED")).andReturn();
        long bookingId = json.readTree(booked.getResponse().getContentAsString()).get("id").asLong();

        // duplicate booking and a full course
        mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + alice))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + bob))
                .andExpect(status().isConflict());

        // student view contains no student details; own list has the booking
        mvc.perform(get("/api/bookings/my-bookings").header("Authorization", "Bearer " + alice))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].student").doesNotExist());

        // ownership: Bob cannot cancel Alice's booking
        mvc.perform(patch("/api/bookings/" + bookingId + "/cancel").header("Authorization", "Bearer " + bob))
                .andExpect(status().isNotFound());

        mvc.perform(patch("/api/bookings/" + bookingId + "/cancel").header("Authorization", "Bearer " + alice))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CANCELLED"));

        // seat is released, so Bob can now enroll
        mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + bob))
                .andExpect(status().isCreated());

        // a course with bookings cannot be deleted
        mvc.perform(delete("/api/courses/" + courseId).header("Authorization", "Bearer " + admin))
                .andExpect(status().isConflict());
    }

    @Test
    void adminBookingManagementHidesPasswords() throws Exception {
        String admin = adminToken();
        long courseId = createCourse(admin, 3);
        String student = registerAndLogin();
        MvcResult booked = mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + student))
                .andExpect(status().isCreated()).andReturn();
        long bookingId = json.readTree(booked.getResponse().getContentAsString()).get("id").asLong();

        MvcResult list = mvc.perform(get("/api/admin/bookings").header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk()).andReturn();
        String body = list.getResponse().getContentAsString();
        JsonNode first = json.readTree(body).get(0);
        org.junit.jupiter.api.Assertions.assertTrue(first.get("student").has("email"));
        org.junit.jupiter.api.Assertions.assertFalse(body.toLowerCase().contains("password"));

        mvc.perform(patch("/api/admin/bookings/" + bookingId + "/status").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"PENDING\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"));
        mvc.perform(get("/api/admin/bookings/" + bookingId).header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk());
    }

    @Test
    void catalogueFiltersAndPaginationWork() throws Exception {
        String admin = adminToken();
        long id = createCourse(admin, 4);
        MvcResult result = mvc.perform(get("/api/courses/catalog")
                        .param("q", "Test Course").param("category", "Web")
                        .param("level", "Beginner").param("sort", "name").param("page", "0").param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.size").value(1))
                .andExpect(jsonPath("$.page").value(0)).andExpect(jsonPath("$.totalElements").isNumber())
                .andExpect(jsonPath("$.content[0].category").value("Web")).andReturn();
        org.junit.jupiter.api.Assertions.assertTrue(json.readTree(result.getResponse().getContentAsString())
                .get("totalElements").asLong() >= 1);
        mvc.perform(get("/api/courses/catalog").param("size", "101"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/courses/" + id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.level").value("Beginner"));
    }

    @Test
    void profileWishlistReviewsAndLessonProgressAreProtectedAndPersistent() throws Exception {
        String admin = adminToken();
        long courseId = createCourse(admin, 2);
        MvcResult moduleResult = mvc.perform(post("/api/admin/courses/" + courseId + "/modules")
                        .header("Authorization", "Bearer " + admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moduleOrder\":1,\"title\":\"Start here\",\"description\":\"Basics\"}"))
                .andExpect(status().isCreated()).andReturn();
        long moduleId = json.readTree(moduleResult.getResponse().getContentAsString()).get("id").asLong();
        MvcResult firstLesson = mvc.perform(post("/api/admin/modules/" + moduleId + "/lessons")
                        .header("Authorization", "Bearer " + admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lessonOrder\":1,\"title\":\"Lesson one\",\"description\":\"Intro\","
                                + "\"videoUrl\":\"https://video.example/one\"}"))
                .andExpect(status().isCreated()).andReturn();
        MvcResult secondLesson = mvc.perform(post("/api/admin/modules/" + moduleId + "/lessons")
                        .header("Authorization", "Bearer " + admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lessonOrder\":2,\"title\":\"Lesson two\",\"description\":\"Practice\"}"))
                .andExpect(status().isCreated()).andReturn();
        long firstLessonId = json.readTree(firstLesson.getResponse().getContentAsString()).get("id").asLong();
        long secondLessonId = json.readTree(secondLesson.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(get("/api/courses/" + courseId + "/curriculum"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.modules[0].lessons[0].videoUrl").doesNotExist());
        String student = registerAndLogin();
        mvc.perform(get("/api/learning/courses/" + courseId + "/progress")
                        .header("Authorization", "Bearer " + student))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/courses/" + courseId + "/reviews").header("Authorization", "Bearer " + student)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":5,\"comment\":\"Not enrolled\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/wishlist/" + courseId).header("Authorization", "Bearer " + student))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/wishlist/" + courseId).header("Authorization", "Bearer " + student))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/wishlist").header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        MvcResult bookingResult = mvc.perform(post("/api/bookings/" + courseId).header("Authorization", "Bearer " + student))
                .andExpect(status().isCreated()).andReturn();
        long bookingId = json.readTree(bookingResult.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(get("/api/courses/" + courseId + "/curriculum").header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.modules[0].lessons[0].videoUrl")
                        .value("https://video.example/one"));
        mvc.perform(post("/api/courses/" + courseId + "/reviews").header("Authorization", "Bearer " + student)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":5,\"comment\":\"Excellent course\"}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/courses/" + courseId + "/reviews").header("Authorization", "Bearer " + student)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":4,\"comment\":\"Duplicate\"}"))
                .andExpect(status().isConflict());
        mvc.perform(get("/api/courses/" + courseId + "/reviews"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.averageRating").value(5.0))
                .andExpect(jsonPath("$.reviewCount").value(1));
        mvc.perform(put("/api/learning/lessons/" + firstLessonId + "/complete")
                        .header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percentComplete").value(50));
        mvc.perform(put("/api/learning/lessons/" + secondLessonId + "/complete")
                        .header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.percentComplete").value(100));
        mvc.perform(get("/api/bookings/my-bookings").header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("COMPLETED"));
        mvc.perform(patch("/api/bookings/" + bookingId + "/cancel").header("Authorization", "Bearer " + student))
                .andExpect(status().isConflict());
    }

    @Test
    void profileCanBeUpdatedWithoutChangingEmailAndAdminApisRemainRestricted() throws Exception {
        String student = registerAndLogin();
        mvc.perform(put("/api/auth/me").header("Authorization", "Bearer " + student)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Updated Student\",\"phoneNumber\":\"+1 555 555 5555\","
                                + "\"bio\":\"Learning\",\"profileImageUrl\":\"https://example.test/avatar.png\","
                                + "\"learningInterests\":\"Java, SQL\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Updated Student"))
                .andExpect(jsonPath("$.email").exists()).andExpect(jsonPath("$.phoneNumber").value("+1 555 555 5555"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + student))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + adminToken()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalStudents").isNumber());
    }

    @Test
    void deletingAnUnusedCourseAlsoRemovesItsCurriculumAndWishlistReferences() throws Exception {
        String admin = adminToken();
        long courseId = createCourse(admin, 2);
        MvcResult moduleResult = mvc.perform(post("/api/admin/courses/" + courseId + "/modules")
                        .header("Authorization", "Bearer " + admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moduleOrder\":1,\"title\":\"Optional module\"}"))
                .andExpect(status().isCreated()).andReturn();
        long moduleId = json.readTree(moduleResult.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(post("/api/admin/modules/" + moduleId + "/lessons")
                        .header("Authorization", "Bearer " + admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lessonOrder\":1,\"title\":\"Optional lesson\"}"))
                .andExpect(status().isCreated());
        String student = registerAndLogin();
        mvc.perform(post("/api/wishlist/" + courseId).header("Authorization", "Bearer " + student))
                .andExpect(status().isCreated());
        mvc.perform(delete("/api/courses/" + courseId).header("Authorization", "Bearer " + admin))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/wishlist").header("Authorization", "Bearer " + student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    }
}
