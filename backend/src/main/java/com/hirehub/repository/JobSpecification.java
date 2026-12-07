package com.hirehub.repository;

import com.hirehub.entity.Job;
import com.hirehub.entity.enums.EmploymentType;
import com.hirehub.entity.enums.JobStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public final class JobSpecification {

    private JobSpecification() {}

    public static Specification<Job> filterJobs(
            String keyword,
            String location,
            String category,
            EmploymentType employmentType,
            BigDecimal minSalary,
            Integer experience,
            String skill,
            boolean activeOnly
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (activeOnly) {
                predicates.add(cb.equal(root.get("status"), JobStatus.OPEN));
                predicates.add(cb.greaterThanOrEqualTo(root.get("expirationDate"), LocalDate.now()));
            }

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), pattern);
                Predicate skillMatch = cb.like(cb.lower(root.get("requiredSkills")), pattern);
                Predicate companyMatch = cb.like(cb.lower(root.get("company").get("name")), pattern);
                predicates.add(cb.or(titleMatch, descMatch, skillMatch, companyMatch));
            }

            if (location != null && !location.isBlank()) {
                String locPattern = "%" + location.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("location")), locPattern));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (employmentType != null) {
                predicates.add(cb.equal(root.get("employmentType"), employmentType));
            }

            if (minSalary != null) {
                predicates.add(cb.or(
                        cb.greaterThanOrEqualTo(root.get("maxSalary"), minSalary),
                        cb.greaterThanOrEqualTo(root.get("minSalary"), minSalary)
                ));
            }

            if (experience != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("minExperience"), experience));
                predicates.add(cb.greaterThanOrEqualTo(root.get("maxExperience"), experience));
            }

            if (skill != null && !skill.isBlank()) {
                String skillPattern = "%" + skill.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("requiredSkills")), skillPattern));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
