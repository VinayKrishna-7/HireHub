package com.hirehub.repository;

import com.hirehub.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByJobSeekerIdOrderByUploadedAtDesc(Long jobSeekerId);
    Optional<Resume> findByJobSeekerIdAndPrimaryResumeTrue(Long jobSeekerId);
}
