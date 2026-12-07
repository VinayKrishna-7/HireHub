package com.hirehub.controller;

import com.hirehub.dto.request.ApplicationRequest;
import com.hirehub.dto.response.ApplicationResponse;
import com.hirehub.dto.response.PagedResponse;
import com.hirehub.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/applications")
@PreAuthorize("hasRole('JOB_SEEKER')")
@Tag(name = "Applications", description = "Apply for jobs and track application status")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    @Operation(summary = "Apply for a job (prevents duplicate applications)")
    public ResponseEntity<ApplicationResponse> applyForJob(@Valid @RequestBody ApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.applyForJob(request));
    }

    @GetMapping("/my")
    @Operation(summary = "View all my job applications and interview schedules")
    public ResponseEntity<PagedResponse<ApplicationResponse>> getMyApplications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(applicationService.getMyApplications(page, size));
    }

    @PatchMapping("/{applicationId}/withdraw")
    @Operation(summary = "Withdraw a submitted job application")
    public ResponseEntity<ApplicationResponse> withdrawApplication(@PathVariable Long applicationId) {
        return ResponseEntity.ok(applicationService.withdrawApplication(applicationId));
    }
}
