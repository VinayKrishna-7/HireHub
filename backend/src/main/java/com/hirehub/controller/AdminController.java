package com.hirehub.controller;

import com.hirehub.dto.response.AdminDashboardResponse;
import com.hirehub.dto.response.ApiResponse;
import com.hirehub.dto.response.JobResponse;
import com.hirehub.dto.response.UserSummaryResponse;
import com.hirehub.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Administrator", description = "Platform statistics, user/recruiter management & job moderation")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Get platform-wide dashboard statistics")
    public ResponseEntity<AdminDashboardResponse> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    @Operation(summary = "List all registered users")
    public ResponseEntity<List<UserSummaryResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PatchMapping("/users/{userId}/toggle-active")
    @Operation(summary = "Activate or deactivate a user account")
    public ResponseEntity<UserSummaryResponse> toggleUserActive(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.toggleUserActive(userId));
    }

    @PatchMapping("/recruiters/{userId}/toggle-verify")
    @Operation(summary = "Verify or unverify a recruiter account")
    public ResponseEntity<UserSummaryResponse> toggleRecruiterVerification(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.toggleRecruiterVerification(userId));
    }

    @GetMapping("/jobs")
    @Operation(summary = "List all job postings for moderation")
    public ResponseEntity<List<JobResponse>> getAllJobs() {
        return ResponseEntity.ok(adminService.getAllJobs());
    }

    @DeleteMapping("/jobs/{jobId}")
    @Operation(summary = "Remove a job posting")
    public ResponseEntity<ApiResponse> deleteJob(@PathVariable Long jobId) {
        adminService.deleteJob(jobId);
        return ResponseEntity.ok(new ApiResponse(true, "Job removed by administrator"));
    }
}
