package com.hirehub.service;

import com.hirehub.dto.request.InterviewRequest;
import com.hirehub.dto.request.RecruiterProfileRequest;
import com.hirehub.dto.request.UpdateApplicationStatusRequest;
import com.hirehub.dto.response.*;
import com.hirehub.entity.*;
import com.hirehub.entity.enums.ApplicationStatus;
import com.hirehub.entity.enums.InterviewStatus;
import com.hirehub.entity.enums.NotificationType;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.exception.UnauthorizedException;
import com.hirehub.repository.*;
import com.hirehub.security.SecurityUtils;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class RecruiterService {

    private static final DateTimeFormatter TS_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final RecruiterProfileRepository recruiterRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final JobSeekerService jobSeekerService;
    private final NotificationService notificationService;
    private final DtoMapper mapper;

    public RecruiterService(
            RecruiterProfileRepository recruiterRepository,
            CompanyRepository companyRepository,
            UserRepository userRepository,
            JobRepository jobRepository,
            JobApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            JobSeekerService jobSeekerService,
            NotificationService notificationService,
            DtoMapper mapper
    ) {
        this.recruiterRepository = recruiterRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.jobSeekerService = jobSeekerService;
        this.notificationService = notificationService;
        this.mapper = mapper;
    }

    public RecruiterProfileResponse getMyProfile() {
        return mapper.toRecruiterProfileResponse(getCurrentRecruiter());
    }

    @Transactional
    public RecruiterProfileResponse updateMyProfile(RecruiterProfileRequest request) {
        RecruiterProfile profile = getCurrentRecruiter();
        User user = profile.getUser();
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
            userRepository.save(user);
        }

        profile.setDesignation(request.getDesignation());
        profile.setDepartment(request.getDepartment());

        Company company = profile.getCompany() != null ? profile.getCompany() : new Company();
        company.setName(request.getCompanyName().trim());
        company.setIndustry(request.getCompanyIndustry());
        company.setWebsite(request.getCompanyWebsite());
        company.setLocation(request.getCompanyLocation());
        company.setCompanySize(request.getCompanySize());
        company.setDescription(request.getCompanyDescription());
        company = companyRepository.save(company);

        profile.setCompany(company);
        return mapper.toRecruiterProfileResponse(recruiterRepository.save(profile));
    }

    public PagedResponse<ApplicationResponse> getApplicantsForJob(Long jobId, int page, int size) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You can only view applicants for your own jobs");
        }
        Page<JobApplication> appPage = applicationRepository.findByJobIdOrderByAppliedAtDesc(
                jobId, PageRequest.of(page, size)
        );
        List<ApplicationResponse> content = appPage.getContent().stream().map(mapper::toApplicationResponse).toList();
        return PagedResponse.from(appPage, content);
    }

    public List<ApplicationResponse> getAllMyApplicants() {
        RecruiterProfile recruiter = getCurrentRecruiter();
        return applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(recruiter.getId())
                .stream()
                .map(mapper::toApplicationResponse)
                .toList();
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long applicationId, UpdateApplicationStatusRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!app.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You can only manage applications for your own job postings");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Candidate has withdrawn this application");
        }

        app.setStatus(request.getStatus());
        if (request.getNotes() != null) {
            app.setRecruiterNotes(request.getNotes());
        }
        String entry = request.getStatus().name() + " at " + LocalDateTime.now().format(TS_FORMAT);
        app.setStatusHistory(ApplicationService.appendHistory(app.getStatusHistory(), entry));

        JobApplication saved = applicationRepository.save(app);

        notificationService.createNotification(
                app.getJobSeeker().getUser(),
                "Application Status Updated",
                "Your application for " + app.getJob().getTitle() + " is now " + request.getStatus().name(),
                NotificationType.APPLICATION_STATUS_UPDATED
        );

        return mapper.toApplicationResponse(saved);
    }

    @Transactional
    public InterviewResponse scheduleInterview(InterviewRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        JobApplication app = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!app.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedException("You can only schedule interviews for your own job postings");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN || app.getStatus() == ApplicationStatus.REJECTED) {
            throw new BadRequestException("Cannot schedule an interview for a withdrawn or rejected application");
        }

        Interview interview = new Interview();
        interview.setApplication(app);
        interview.setScheduledAt(request.getScheduledAt());
        interview.setInterviewMode(request.getInterviewMode());
        interview.setMeetingLinkOrLocation(request.getMeetingLinkOrLocation().trim());
        interview.setInterviewerName(request.getInterviewerName());
        interview.setNotes(request.getNotes());
        interview.setStatus(InterviewStatus.SCHEDULED);
        interview = interviewRepository.save(interview);

        app.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
        String entry = "INTERVIEW_SCHEDULED at " + LocalDateTime.now().format(TS_FORMAT);
        app.setStatusHistory(ApplicationService.appendHistory(app.getStatusHistory(), entry));
        applicationRepository.save(app);

        notificationService.createNotification(
                app.getJobSeeker().getUser(),
                "Interview Scheduled",
                "Interview for " + app.getJob().getTitle() + " scheduled on " + request.getScheduledAt().format(TS_FORMAT),
                NotificationType.INTERVIEW_SCHEDULED
        );

        return mapper.toInterviewResponse(interview);
    }

    public List<InterviewResponse> getMyInterviews() {
        RecruiterProfile recruiter = getCurrentRecruiter();
        return interviewRepository.findByApplicationJobRecruiterIdOrderByScheduledAtAsc(recruiter.getId())
                .stream()
                .map(mapper::toInterviewResponse)
                .toList();
    }

    public ResumeAndResource loadCandidateResume(Long resumeId) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Resume resume = jobSeekerService.getResumeEntity(resumeId);
        if (!applicationRepository.existsByJobRecruiterIdAndResumeId(recruiter.getId(), resumeId)) {
            throw new UnauthorizedException("You can only download resumes of candidates who applied to your jobs");
        }
        Resource resource = jobSeekerService.loadResumeAsResource(resume);
        return new ResumeAndResource(resume, resource);
    }

    private RecruiterProfile getCurrentRecruiter() {
        String email = SecurityUtils.getCurrentUserEmail();
        return recruiterRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));
    }

    public record ResumeAndResource(Resume resume, Resource resource) {}
}
