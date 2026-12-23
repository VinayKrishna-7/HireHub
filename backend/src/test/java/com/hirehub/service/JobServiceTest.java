package com.hirehub.service;

import com.hirehub.dto.request.JobRequest;
import com.hirehub.entity.Company;
import com.hirehub.entity.RecruiterProfile;
import com.hirehub.entity.enums.EmploymentType;
import com.hirehub.exception.BadRequestException;
import com.hirehub.repository.InterviewRepository;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.JobRepository;
import com.hirehub.repository.RecruiterProfileRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock private JobRepository jobRepository;
    @Mock private RecruiterProfileRepository recruiterRepository;
    @Mock private JobApplicationRepository applicationRepository;
    @Mock private InterviewRepository interviewRepository;
    @Mock private DtoMapper mapper;

    @InjectMocks
    private JobService jobService;

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createJob_minSalaryGreaterThanMax_shouldThrowBadRequest() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("recruiter@test.local", null, List.of())
        );
        RecruiterProfile recruiter = new RecruiterProfile();
        recruiter.setId(1L);
        recruiter.setVerified(true);
        recruiter.setCompany(new Company());

        when(recruiterRepository.findByUserEmail("recruiter@test.local"))
                .thenReturn(Optional.of(recruiter));

        JobRequest req = new JobRequest();
        req.setTitle("Java Developer");
        req.setCategory("Engineering");
        req.setDescription("Build APIs");
        req.setRequiredSkills("Java, Spring Boot");
        req.setLocation("Remote");
        req.setEmploymentType(EmploymentType.FULL_TIME);
        req.setMinSalary(new BigDecimal("2000000"));
        req.setMaxSalary(new BigDecimal("1000000"));
        req.setMinExperience(1);
        req.setMaxExperience(3);
        req.setExpirationDate(LocalDate.now().plusDays(30));

        assertThrows(BadRequestException.class, () -> jobService.createJob(req));
    }
}
