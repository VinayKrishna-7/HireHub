package com.hirehub.repository;

import com.hirehub.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByApplicationIdOrderByScheduledAtAsc(Long applicationId);
    List<Interview> findByApplicationJobSeekerIdOrderByScheduledAtAsc(Long jobSeekerId);
    List<Interview> findByApplicationJobRecruiterIdOrderByScheduledAtAsc(Long recruiterId);
}
