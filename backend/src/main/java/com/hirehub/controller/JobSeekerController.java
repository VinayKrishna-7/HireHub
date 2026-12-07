package com.hirehub.controller;

import com.hirehub.dto.request.JobSeekerProfileRequest;
import com.hirehub.dto.response.ApiResponse;
import com.hirehub.dto.response.JobSeekerProfileResponse;
import com.hirehub.dto.response.ResumeResponse;
import com.hirehub.entity.Resume;
import com.hirehub.exception.UnauthorizedException;
import com.hirehub.service.JobSeekerService;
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
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/seeker")
@PreAuthorize("hasRole('JOB_SEEKER')")
@Tag(name = "Job Seeker", description = "Manage candidate profile and PDF resumes")
public class JobSeekerController {

    private final JobSeekerService jobSeekerService;

    public JobSeekerController(JobSeekerService jobSeekerService) {
        this.jobSeekerService = jobSeekerService;
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current job seeker profile")
    public ResponseEntity<JobSeekerProfileResponse> getProfile() {
        return ResponseEntity.ok(jobSeekerService.getMyProfile());
    }

    @PutMapping("/profile")
    @Operation(summary = "Update current job seeker profile")
    public ResponseEntity<JobSeekerProfileResponse> updateProfile(@Valid @RequestBody JobSeekerProfileRequest request) {
        return ResponseEntity.ok(jobSeekerService.updateMyProfile(request));
    }

    @PostMapping(value = "/resumes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a PDF resume")
    public ResponseEntity<ResumeResponse> uploadResume(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobSeekerService.uploadResume(file));
    }

    @GetMapping("/resumes")
    @Operation(summary = "List my uploaded resumes")
    public ResponseEntity<List<ResumeResponse>> getMyResumes() {
        return ResponseEntity.ok(jobSeekerService.getMyResumes());
    }

    @GetMapping("/resumes/{resumeId}/download")
    @Operation(summary = "Download my resume PDF")
    public ResponseEntity<Resource> downloadMyResume(@PathVariable Long resumeId) {
        var profile = jobSeekerService.getCurrentSeekerProfile();
        Resume resume = jobSeekerService.getResumeEntity(resumeId);
        if (!resume.getJobSeeker().getId().equals(profile.getId())) {
            throw new UnauthorizedException("You cannot download another candidate's resume");
        }
        Resource resource = jobSeekerService.loadResumeAsResource(resume);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resume.getFileName() + "\"")
                .body(resource);
    }

    @DeleteMapping("/resumes/{resumeId}")
    @Operation(summary = "Delete one of my uploaded resumes")
    public ResponseEntity<ApiResponse> deleteResume(@PathVariable Long resumeId) {
        jobSeekerService.deleteResume(resumeId);
        return ResponseEntity.ok(new ApiResponse(true, "Resume deleted successfully"));
    }
}
