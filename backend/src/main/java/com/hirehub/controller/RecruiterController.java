package com.hirehub.controller;

import com.hirehub.dto.request.InterviewRequest;
import com.hirehub.dto.request.JobRequest;
import com.hirehub.dto.request.RecruiterProfileRequest;
import com.hirehub.dto.request.UpdateApplicationStatusRequest;
import com.hirehub.dto.response.*;
import com.hirehub.service.JobService;
import com.hirehub.service.RecruiterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter")
@PreAuthorize("hasRole('RECRUITER')")
@Tag(name = "Recruiter", description = "Recruiter profile, job postings, applicants, resume downloads & interviews")
public class RecruiterController {

    private final RecruiterService recruiterService;
    private final JobService jobService;

    public RecruiterController(RecruiterService recruiterService, JobService jobService) {
        this.recruiterService = recruiterService;
        this.jobService = jobService;
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current recruiter and company profile")
    public ResponseEntity<RecruiterProfileResponse> getProfile() {
        return ResponseEntity.ok(recruiterService.getMyProfile());
    }

    @PutMapping("/profile")
    @Operation(summary = "Create or update recruiter and company profile")
    public ResponseEntity<RecruiterProfileResponse> updateProfile(@Valid @RequestBody RecruiterProfileRequest request) {
        return ResponseEntity.ok(recruiterService.updateMyProfile(request));
    }

    @GetMapping("/jobs")
    @Operation(summary = "List jobs posted by the current recruiter")
    public ResponseEntity<PagedResponse<JobResponse>> getMyJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(jobService.getMyPostedJobs(page, size));
    }

    @PostMapping("/jobs")
    @Operation(summary = "Create a new job posting")
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(request));
    }

    @PutMapping("/jobs/{jobId}")
    @Operation(summary = "Update an existing job posting")
    public ResponseEntity<JobResponse> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJob(jobId, request));
    }

    @DeleteMapping("/jobs/{jobId}")
    @Operation(summary = "Delete a job posting")
    public ResponseEntity<ApiResponse> deleteJob(@PathVariable Long jobId) {
        jobService.deleteJob(jobId);
        return ResponseEntity.ok(new ApiResponse(true, "Job posting deleted successfully"));
    }

    @GetMapping("/jobs/{jobId}/applicants")
    @Operation(summary = "View applicants for a specific job")
    public ResponseEntity<PagedResponse<ApplicationResponse>> getApplicantsForJob(
            @PathVariable Long jobId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(recruiterService.getApplicantsForJob(jobId, page, size));
    }

    @GetMapping("/applicants")
    @Operation(summary = "View all applicants across all my job postings")
    public ResponseEntity<List<ApplicationResponse>> getAllMyApplicants() {
        return ResponseEntity.ok(recruiterService.getAllMyApplicants());
    }

    @PatchMapping("/applications/{applicationId}/status")
    @Operation(summary = "Shortlist, reject, or update an application status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable Long applicationId,
            @Valid @RequestBody UpdateApplicationStatusRequest request
    ) {
        return ResponseEntity.ok(recruiterService.updateApplicationStatus(applicationId, request));
    }

    @PostMapping("/interviews")
    @Operation(summary = "Schedule an interview for an applicant")
    public ResponseEntity<InterviewResponse> scheduleInterview(@Valid @RequestBody InterviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(recruiterService.scheduleInterview(request));
    }

    @GetMapping("/interviews")
    @Operation(summary = "List scheduled interviews for recruiter")
    public ResponseEntity<List<InterviewResponse>> getMyInterviews() {
        return ResponseEntity.ok(recruiterService.getMyInterviews());
    }

    @GetMapping("/resumes/{resumeId}/download")
    @Operation(summary = "Download candidate PDF resume")
    public ResponseEntity<Resource> downloadCandidateResume(@PathVariable Long resumeId) {
        RecruiterService.ResumeAndResource data = recruiterService.loadCandidateResume(resumeId);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + data.resume().getFileName() + "\"")
                .body(data.resource());
    }
}
