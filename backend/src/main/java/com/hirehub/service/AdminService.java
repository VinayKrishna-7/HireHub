package com.hirehub.service;

import com.hirehub.dto.response.AdminDashboardResponse;
import com.hirehub.dto.response.JobResponse;
import com.hirehub.dto.response.UserSummaryResponse;
import com.hirehub.entity.Job;
import com.hirehub.entity.RecruiterProfile;
import com.hirehub.entity.User;
import com.hirehub.entity.enums.*;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final RecruiterProfileRepository recruiterRepository;
    private final NotificationService notificationService;
    private final JobService jobService;
    private final DtoMapper mapper;

    public AdminService(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            JobRepository jobRepository,
            JobApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            RecruiterProfileRepository recruiterRepository,
            NotificationService notificationService,
            JobService jobService,
            DtoMapper mapper
    ) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.recruiterRepository = recruiterRepository;
        this.notificationService = notificationService;
        this.jobService = jobService;
        this.mapper = mapper;
    }

    public AdminDashboardResponse getDashboardStats() {
        AdminDashboardResponse stats = new AdminDashboardResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalJobSeekers(userRepository.countByRoleName(RoleName.ROLE_JOB_SEEKER));
        stats.setTotalRecruiters(userRepository.countByRoleName(RoleName.ROLE_RECRUITER));
        stats.setTotalCompanies(companyRepository.count());
        stats.setTotalJobs(jobRepository.count());
        stats.setOpenJobs(jobRepository.countByStatus(JobStatus.OPEN));
        stats.setTotalApplications(applicationRepository.count());
        stats.setShortlistedApplications(applicationRepository.countByStatus(ApplicationStatus.SHORTLISTED));
        stats.setScheduledInterviews(interviewRepository.count());
        return stats;
    }

    public List<UserSummaryResponse> getAllUsers() {
        return userRepository.findAll(Sort.by("createdAt").descending())
                .stream()
                .map(mapper::toUserSummaryResponse)
                .toList();
    }

    @Transactional
    public UserSummaryResponse toggleUserActive(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getRole().getName() == RoleName.ROLE_ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be deactivated here");
        }
        user.setActive(!user.isActive());
        return mapper.toUserSummaryResponse(userRepository.save(user));
    }

    @Transactional
    public UserSummaryResponse toggleRecruiterVerification(Long userId) {
        RecruiterProfile profile = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found for user: " + userId));
        profile.setVerified(!profile.isVerified());
        recruiterRepository.save(profile);

        if (profile.isVerified()) {
            notificationService.createNotification(
                    profile.getUser(),
                    "Recruiter Account Verified",
                    "Your recruiter account has been verified by an administrator.",
                    NotificationType.ACCOUNT_VERIFIED
            );
        }
        return mapper.toUserSummaryResponse(profile.getUser());
    }

    public List<JobResponse> getAllJobs() {
        return jobRepository.findAll(Sort.by("createdAt").descending())
                .stream()
                .map(mapper::toJobResponse)
                .toList();
    }

    @Transactional
    public void deleteJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        jobService.deleteJobWithDependencies(job);
    }
}
