package com.hirehub.service;

import com.hirehub.dto.request.ApplicationRequest;
import com.hirehub.dto.response.ApplicationResponse;
import com.hirehub.entity.*;
import com.hirehub.entity.enums.ApplicationStatus;
import com.hirehub.entity.enums.JobStatus;
import com.hirehub.entity.enums.NotificationType;
import com.hirehub.exception.DuplicateResourceException;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.JobRepository;
import com.hirehub.repository.ResumeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock private JobApplicationRepository applicationRepository;
    @Mock private JobRepository jobRepository;
    @Mock private ResumeRepository resumeRepository;
    @Mock private JobSeekerService jobSeekerService;
    @Mock private NotificationService notificationService;
    @Mock private DtoMapper mapper;

    @InjectMocks
    private ApplicationService applicationService;

    @Test
    void applyForJob_shouldPreventDuplicateApplication() {
        JobSeekerProfile seeker = buildSeeker(1L);
        Job job = buildOpenJob(5L);

        ApplicationRequest req = new ApplicationRequest();
        req.setJobId(5L);

        when(jobSeekerService.getCurrentSeekerProfile()).thenReturn(seeker);
        when(jobRepository.findById(5L)).thenReturn(Optional.of(job));
        when(applicationRepository.existsByJobIdAndJobSeekerId(5L, 1L)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> applicationService.applyForJob(req));
        verify(applicationRepository, never()).save(any());
    }

    @Test
    void applyForJob_validRequest_shouldSaveAndNotifyRecruiter() {
        JobSeekerProfile seeker = buildSeeker(1L);
        Job job = buildOpenJob(5L);

        ApplicationRequest req = new ApplicationRequest();
        req.setJobId(5L);
        req.setCoverLetter("Excited to join!");

        ApplicationResponse expected = new ApplicationResponse();
        expected.setId(100L);
        expected.setStatus(ApplicationStatus.APPLIED);

        when(jobSeekerService.getCurrentSeekerProfile()).thenReturn(seeker);
        when(jobRepository.findById(5L)).thenReturn(Optional.of(job));
        when(applicationRepository.existsByJobIdAndJobSeekerId(5L, 1L)).thenReturn(false);
        when(resumeRepository.findByJobSeekerIdAndPrimaryResumeTrue(1L)).thenReturn(Optional.empty());
        when(applicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));
        when(mapper.toApplicationResponse(any(JobApplication.class))).thenReturn(expected);

        ApplicationResponse result = applicationService.applyForJob(req);

        assertEquals(ApplicationStatus.APPLIED, result.getStatus());
        verify(notificationService, times(1))
                .createNotification(any(), anyString(), anyString(), eq(NotificationType.APPLICATION_SUBMITTED));
    }

    private JobSeekerProfile buildSeeker(Long id) {
        User user = new User();
        user.setId(11L);
        user.setFullName("Aarav Patel");
        JobSeekerProfile seeker = new JobSeekerProfile();
        seeker.setId(id);
        seeker.setUser(user);
        return seeker;
    }

    private Job buildOpenJob(Long id) {
        User recUser = new User();
        recUser.setId(22L);
        recUser.setFullName("Priya Sharma");
        RecruiterProfile recruiter = new RecruiterProfile();
        recruiter.setId(2L);
        recruiter.setUser(recUser);

        Job job = new Job();
        job.setId(id);
        job.setTitle("Java Developer");
        job.setStatus(JobStatus.OPEN);
        job.setExpirationDate(LocalDate.now().plusDays(15));
        job.setRecruiter(recruiter);
        return job;
    }
}
