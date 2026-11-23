package com.courseregistration.controller;

import com.courseregistration.dto.AdminStatsResponse;
import com.courseregistration.dto.UserResponse;
import com.courseregistration.service.AdminService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService admin;
    public AdminController(AdminService admin) { this.admin = admin; }

    @GetMapping("/stats")
    public AdminStatsResponse stats() { return admin.stats(); }

    @GetMapping("/students")
    public List<UserResponse> students() { return admin.students(); }
}
