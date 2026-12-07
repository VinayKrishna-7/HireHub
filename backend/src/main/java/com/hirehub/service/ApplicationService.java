package com.hirehub.service;

import com.hirehub.dto.request.ApplicationRequest;
import com.hirehub.dto.response.ApplicationResponse;
import com.hirehub.dto.response.PagedResponse;
import com.hirehub.entity.Job;
import com.hirehub.entity.JobApplication;
import com.hirehub.entity.JobSeekerProfile;
import com.hirehub.entity.Resume;
import com.hirehub.entity.enums.ApplicationStatus;
import com.hirehub.entity.enums.JobStatus;
import com.hirehub.entity.enums.NotificationType;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.DuplicateResourceException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.exception.UnauthorizedException;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.JobRepository;
import com.hirehub.repository.ResumeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ApplicationService {

    private static final DateTimeFormatter TS_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final JobSeekerService jobSeekerService;
    private final NotificationService notificationService;
    private final DtoMapper mapper;

    public ApplicationService(
            JobApplicationRepository applicationRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            JobSeekerService jobSeekerService,
            NotificationService notificationService,
            DtoMapper mapper
    ) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.jobSeekerService = jobSeekerService;
        this.notificationService = notificationService;
        this.mapper = mapper;
    }

    @Transactional
    public ApplicationResponse applyForJob(ApplicationRequest request) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfile();
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + request.getJobId()));

        if (job.getStatus() != JobStatus.OPEN || job.getExpirationDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("This job posting is no longer accepting applications");
        }

        if (applicationRepository.existsByJobIdAndJobSeekerId(job.getId(), seeker.getId())) {
            throw new DuplicateResourceException("You have already applied for this job");
        }

        Resume resume = resolveResume(request.getResumeId(), seeker.getId());

        JobApplication app = new JobApplication();
        app.setJob(job);
        app.setJobSeeker(seeker);
        app.setResume(resume);
        app.setCoverLetter(request.getCoverLetter());
        app.setStatus(ApplicationStatus.APPLIED);
        app.setStatusHistory("APPLIED at " + LocalDateTime.now().format(TS_FORMAT));

        JobApplication saved = applicationRepository.save(app);

        notificationService.createNotification(
                job.getRecruiter().getUser(),
                "New Candidate Application",
                seeker.getUser().getFullName() + " applied for " + job.getTitle(),
                NotificationType.APPLICATION_SUBMITTED
        );

        return mapper.toApplicationResponse(saved);
    }

    public PagedResponse<ApplicationResponse> getMyApplications(int page, int size) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfile();
        Page<JobApplication> appPage = applicationRepository.findByJobSeekerIdOrderByAppliedAtDesc(
                seeker.getId(), PageRequest.of(page, size)
        );
        List<ApplicationResponse> content = appPage.getContent().stream().map(mapper::toApplicationResponse).toList();
        return PagedResponse.from(appPage, content);
    }

    @Transactional
    public ApplicationResponse withdrawApplication(Long applicationId) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfile();
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!app.getJobSeeker().getId().equals(seeker.getId())) {
            throw new UnauthorizedException("You cannot withdraw another candidate's application");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Application is already withdrawn");
        }

        app.setStatus(ApplicationStatus.WITHDRAWN);
        String entry = "WITHDRAWN at " + LocalDateTime.now().format(TS_FORMAT);
        app.setStatusHistory(appendHistory(app.getStatusHistory(), entry));
        return mapper.toApplicationResponse(applicationRepository.save(app));
    }

    private Resume resolveResume(Long requestedResumeId, Long seekerId) {
        if (requestedResumeId != null) {
            Resume resume = resumeRepository.findById(requestedResumeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected resume not found"));
            if (!resume.getJobSeeker().getId().equals(seekerId)) {
                throw new UnauthorizedException("Selected resume does not belong to your profile");
            }
            return resume;
        }
        return resumeRepository.findByJobSeekerIdAndPrimaryResumeTrue(seekerId).orElse(null);
    }

    public static String appendHistory(String existing, String entry) {
        if (existing == null || existing.isBlank()) {
            return entry;
        }
        return existing + " | " + entry;
    }
}
