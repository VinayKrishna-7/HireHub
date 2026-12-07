package com.hirehub.repository;

import com.hirehub.entity.JobApplication;
import com.hirehub.entity.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    boolean existsByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);
    boolean existsByJobRecruiterIdAndResumeId(Long recruiterId, Long resumeId);
    List<JobApplication> findByResumeId(Long resumeId);
    List<JobApplication> findByJobId(Long jobId);
    Page<JobApplication> findByJobSeekerIdOrderByAppliedAtDesc(Long jobSeekerId, Pageable pageable);
    Page<JobApplication> findByJobIdOrderByAppliedAtDesc(Long jobId, Pageable pageable);
    List<JobApplication> findByJobRecruiterIdOrderByAppliedAtDesc(Long recruiterId);
    long countByJobId(Long jobId);
    long countByStatus(ApplicationStatus status);
}
