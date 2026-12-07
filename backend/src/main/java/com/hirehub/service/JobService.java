package com.hirehub.service;

import com.hirehub.dto.request.JobRequest;
import com.hirehub.dto.response.JobResponse;
import com.hirehub.dto.response.PagedResponse;
import com.hirehub.entity.Job;
import com.hirehub.entity.JobApplication;
import com.hirehub.entity.RecruiterProfile;
import com.hirehub.entity.enums.EmploymentType;
import com.hirehub.entity.enums.JobStatus;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.exception.UnauthorizedException;
import com.hirehub.repository.InterviewRepository;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.JobRepository;
import com.hirehub.repository.JobSpecification;
import com.hirehub.repository.RecruiterProfileRepository;
import com.hirehub.security.SecurityUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
public class JobService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "createdAt", "maxSalary", "minSalary", "minExperience", "expirationDate", "title"
    );

    private final JobRepository jobRepository;
    private final RecruiterProfileRepository recruiterRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final DtoMapper mapper;

    public JobService(
            JobRepository jobRepository,
            RecruiterProfileRepository recruiterRepository,
            JobApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            DtoMapper mapper
    ) {
        this.jobRepository = jobRepository;
        this.recruiterRepository = recruiterRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.mapper = mapper;
    }

    public PagedResponse<JobResponse> searchJobs(
            String keyword,
            String location,
            String category,
            EmploymentType employmentType,
            BigDecimal minSalary,
            Integer experience,
            String skill,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";

        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(safeSortBy).ascending()
                : Sort.by(safeSortBy).descending();
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);

        Specification<Job> spec = JobSpecification.filterJobs(
                keyword, location, category, employmentType, minSalary, experience, skill, true
        );
        Page<Job> jobPage = jobRepository.findAll(spec, pageable);
        List<JobResponse> content = jobPage.getContent().stream().map(mapper::toJobResponse).toList();
        return PagedResponse.from(jobPage, content);
    }

    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        return mapper.toJobResponse(job);
    }

    public List<String> getCategories() {
        return jobRepository.findDistinctCategories();
    }

    @Transactional
    public JobResponse createJob(JobRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        if (!recruiter.isVerified()) {
            throw new UnauthorizedException("Your recruiter account is pending admin verification");
        }
        if (recruiter.getCompany() == null) {
            throw new BadRequestException("Please complete your recruiter company profile before posting a job");
        }
        validateSalaryAndExperience(request);

        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setCompany(recruiter.getCompany());
        applyJobFields(job, request);
        job.setStatus(request.getStatus() != null ? request.getStatus() : JobStatus.OPEN);

        return mapper.toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long jobId, JobRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You can only update your own job postings");
        }
        validateSalaryAndExperience(request);
        applyJobFields(job, request);
        if (request.getStatus() != null) {
            job.setStatus(request.getStatus());
        }
        return mapper.toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(Long jobId) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You can only delete your own job postings");
        }
        deleteJobWithDependencies(job);
    }

    @Transactional
    public void deleteJobWithDependencies(Job job) {
        List<JobApplication> apps = applicationRepository.findByJobId(job.getId());
        for (JobApplication app : apps) {
            interviewRepository.deleteAll(interviewRepository.findByApplicationIdOrderByScheduledAtAsc(app.getId()));
        }
        applicationRepository.deleteAll(apps);
        jobRepository.delete(job);
    }

    public PagedResponse<JobResponse> getMyPostedJobs(int page, int size) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Job> jobPage = jobRepository.findByRecruiterId(recruiter.getId(), pageable);
        List<JobResponse> content = jobPage.getContent().stream().map(mapper::toJobResponse).toList();
        return PagedResponse.from(jobPage, content);
    }

    private void applyJobFields(Job job, JobRequest req) {
        job.setTitle(req.getTitle().trim());
        job.setCategory(req.getCategory().trim());
        job.setDescription(req.getDescription().trim());
        job.setRequiredSkills(req.getRequiredSkills().trim());
        job.setLocation(req.getLocation().trim());
        job.setEmploymentType(req.getEmploymentType());
        job.setMinSalary(req.getMinSalary());
        job.setMaxSalary(req.getMaxSalary());
        job.setMinExperience(req.getMinExperience());
        job.setMaxExperience(req.getMaxExperience());
        job.setExpirationDate(req.getExpirationDate());
    }

    private void validateSalaryAndExperience(JobRequest req) {
        if (req.getMinSalary() != null && req.getMaxSalary() != null
                && req.getMinSalary().compareTo(req.getMaxSalary()) > 0) {
            throw new BadRequestException("Minimum salary cannot exceed maximum salary");
        }
        if (req.getMinExperience() > req.getMaxExperience()) {
            throw new BadRequestException("Minimum experience cannot exceed maximum experience");
        }
    }

    private RecruiterProfile getCurrentRecruiter() {
        String email = SecurityUtils.getCurrentUserEmail();
        return recruiterRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));
    }
}
