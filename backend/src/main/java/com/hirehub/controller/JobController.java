package com.hirehub.controller;

import com.hirehub.dto.response.JobResponse;
import com.hirehub.dto.response.PagedResponse;
import com.hirehub.entity.enums.EmploymentType;
import com.hirehub.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@Tag(name = "Jobs (Public)", description = "Browse, search, and filter open job postings")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    @Operation(summary = "Search and filter open jobs with pagination and sorting")
    public ResponseEntity<PagedResponse<JobResponse>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(required = false) BigDecimal minSalary,
            @RequestParam(required = false) Integer experience,
            @RequestParam(required = false) String skill,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(jobService.searchJobs(
                keyword, location, category, employmentType, minSalary, experience, skill, page, size, sortBy, sortDir
        ));
    }

    @GetMapping("/categories")
    @Operation(summary = "List distinct job categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(jobService.getCategories());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get job details by ID")
    public ResponseEntity<JobResponse> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }
}
