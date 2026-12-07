package com.hirehub.repository;

import com.hirehub.entity.Job;
import com.hirehub.entity.enums.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {
    Page<Job> findByRecruiterId(Long recruiterId, Pageable pageable);
    long countByStatus(JobStatus status);

    @Query("SELECT DISTINCT j.category FROM Job j ORDER BY j.category ASC")
    List<String> findDistinctCategories();
}
