package com.hirehub.service;

import com.hirehub.dto.response.*;
import com.hirehub.entity.*;
import com.hirehub.repository.InterviewRepository;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.RecruiterProfileRepository;
import com.hirehub.repository.ResumeRepository;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DtoMapper {

    private final ResumeRepository resumeRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final RecruiterProfileRepository recruiterRepository;

    public DtoMapper(
            ResumeRepository resumeRepository,
            JobApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            RecruiterProfileRepository recruiterRepository
    ) {
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.recruiterRepository = recruiterRepository;
    }

    public ResumeResponse toResumeResponse(Resume resume) {
        ResumeResponse dto = new ResumeResponse();
        dto.setId(resume.getId());
        dto.setFileName(resume.getFileName());
        dto.setContentType(resume.getContentType());
        dto.setFileSize(resume.getFileSize());
        dto.setPrimaryResume(resume.isPrimaryResume());
        dto.setUploadedAt(resume.getUploadedAt());
        return dto;
    }

    public JobSeekerProfileResponse toSeekerProfileResponse(JobSeekerProfile profile) {
        JobSeekerProfileResponse dto = new JobSeekerProfileResponse();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUser().getId());
        dto.setFullName(profile.getUser().getFullName());
        dto.setEmail(profile.getUser().getEmail());
        dto.setPhone(profile.getUser().getPhone());
        dto.setHeadline(profile.getHeadline());
        dto.setSummary(profile.getSummary());
        dto.setLocation(profile.getLocation());
        dto.setSkills(profile.getSkills());
        dto.setExperienceYears(profile.getExperienceYears());
        dto.setEducation(profile.getEducation());
        dto.setLinkedinUrl(profile.getLinkedinUrl());
        dto.setGithubUrl(profile.getGithubUrl());
        dto.setExpectedSalary(profile.getExpectedSalary());
        List<ResumeResponse> resumes = resumeRepository.findByJobSeekerIdOrderByUploadedAtDesc(profile.getId())
                .stream()
                .map(this::toResumeResponse)
                .toList();
        dto.setResumes(resumes);
        return dto;
    }

    public RecruiterProfileResponse toRecruiterProfileResponse(RecruiterProfile profile) {
        RecruiterProfileResponse dto = new RecruiterProfileResponse();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUser().getId());
        dto.setFullName(profile.getUser().getFullName());
        dto.setEmail(profile.getUser().getEmail());
        dto.setPhone(profile.getUser().getPhone());
        dto.setDesignation(profile.getDesignation());
        dto.setDepartment(profile.getDepartment());
        dto.setVerified(profile.isVerified());
        if (profile.getCompany() != null) {
            Company c = profile.getCompany();
            dto.setCompanyId(c.getId());
            dto.setCompanyName(c.getName());
            dto.setCompanyIndustry(c.getIndustry());
            dto.setCompanyWebsite(c.getWebsite());
            dto.setCompanyLocation(c.getLocation());
            dto.setCompanySize(c.getCompanySize());
            dto.setCompanyDescription(c.getDescription());
        }
        return dto;
    }

    public JobResponse toJobResponse(Job job) {
        JobResponse dto = new JobResponse();
        dto.setId(job.getId());
        dto.setTitle(job.getTitle());
        dto.setCategory(job.getCategory());
        dto.setDescription(job.getDescription());
        dto.setRequiredSkills(job.getRequiredSkills());
        dto.setLocation(job.getLocation());
        dto.setEmploymentType(job.getEmploymentType());
        dto.setMinSalary(job.getMinSalary());
        dto.setMaxSalary(job.getMaxSalary());
        dto.setMinExperience(job.getMinExperience());
        dto.setMaxExperience(job.getMaxExperience());
        dto.setExpirationDate(job.getExpirationDate());
        dto.setStatus(job.getStatus());
        dto.setCreatedAt(job.getCreatedAt());
        if (job.getCompany() != null) {
            dto.setCompanyId(job.getCompany().getId());
            dto.setCompanyName(job.getCompany().getName());
            dto.setCompanyLocation(job.getCompany().getLocation());
            dto.setCompanyIndustry(job.getCompany().getIndustry());
            dto.setCompanyWebsite(job.getCompany().getWebsite());
        }
        if (job.getRecruiter() != null) {
            dto.setRecruiterId(job.getRecruiter().getId());
            dto.setRecruiterName(job.getRecruiter().getUser().getFullName());
        }
        dto.setApplicantCount(applicationRepository.countByJobId(job.getId()));
        return dto;
    }

    public InterviewResponse toInterviewResponse(Interview interview) {
        InterviewResponse dto = new InterviewResponse();
        dto.setId(interview.getId());
        dto.setApplicationId(interview.getApplication().getId());
        dto.setJobTitle(interview.getApplication().getJob().getTitle());
        dto.setCompanyName(interview.getApplication().getJob().getCompany().getName());
        dto.setCandidateName(interview.getApplication().getJobSeeker().getUser().getFullName());
        dto.setScheduledAt(interview.getScheduledAt());
        dto.setInterviewMode(interview.getInterviewMode());
        dto.setMeetingLinkOrLocation(interview.getMeetingLinkOrLocation());
        dto.setInterviewerName(interview.getInterviewerName());
        dto.setNotes(interview.getNotes());
        dto.setStatus(interview.getStatus());
        return dto;
    }

    public ApplicationResponse toApplicationResponse(JobApplication app) {
        ApplicationResponse dto = new ApplicationResponse();
        dto.setId(app.getId());
        dto.setJobId(app.getJob().getId());
        dto.setJobTitle(app.getJob().getTitle());
        dto.setJobLocation(app.getJob().getLocation());
        dto.setCompanyName(app.getJob().getCompany().getName());
        dto.setJobSeekerId(app.getJobSeeker().getId());
        dto.setCandidateName(app.getJobSeeker().getUser().getFullName());
        dto.setCandidateEmail(app.getJobSeeker().getUser().getEmail());
        dto.setCandidateHeadline(app.getJobSeeker().getHeadline());
        dto.setCandidateSkills(app.getJobSeeker().getSkills());
        dto.setCandidateExperienceYears(app.getJobSeeker().getExperienceYears());
        if (app.getResume() != null) {
            dto.setResumeId(app.getResume().getId());
            dto.setResumeFileName(app.getResume().getFileName());
        }
        dto.setCoverLetter(app.getCoverLetter());
        dto.setStatus(app.getStatus());
        dto.setRecruiterNotes(app.getRecruiterNotes());
        dto.setStatusHistory(app.getStatusHistory());
        dto.setAppliedAt(app.getAppliedAt());
        dto.setUpdatedAt(app.getUpdatedAt());
        dto.setInterviews(interviewRepository.findByApplicationIdOrderByScheduledAtAsc(app.getId())
                .stream()
                .map(this::toInterviewResponse)
                .toList());
        return dto;
    }

    public NotificationResponse toNotificationResponse(Notification notification) {
        NotificationResponse dto = new NotificationResponse();
        dto.setId(notification.getId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setType(notification.getType());
        dto.setRead(notification.isRead());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }

    public UserSummaryResponse toUserSummaryResponse(User user) {
        UserSummaryResponse dto = new UserSummaryResponse();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole().getName().name());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        recruiterRepository.findByUserId(user.getId()).ifPresent(rp -> {
            dto.setRecruiterVerified(rp.isVerified());
            if (rp.getCompany() != null) {
                dto.setCompanyName(rp.getCompany().getName());
            }
        });
        return dto;
    }
}
