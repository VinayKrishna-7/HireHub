package com.hirehub.service;

import com.hirehub.dto.request.JobSeekerProfileRequest;
import com.hirehub.dto.response.JobSeekerProfileResponse;
import com.hirehub.dto.response.ResumeResponse;
import com.hirehub.entity.JobApplication;
import com.hirehub.entity.JobSeekerProfile;
import com.hirehub.entity.Resume;
import com.hirehub.entity.User;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.exception.UnauthorizedException;
import com.hirehub.repository.JobApplicationRepository;
import com.hirehub.repository.JobSeekerProfileRepository;
import com.hirehub.repository.ResumeRepository;
import com.hirehub.repository.UserRepository;
import com.hirehub.security.SecurityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class JobSeekerService {

    private final JobSeekerProfileRepository seekerRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final JobApplicationRepository applicationRepository;
    private final DtoMapper mapper;
    private final Path uploadDir;

    public JobSeekerService(
            JobSeekerProfileRepository seekerRepository,
            UserRepository userRepository,
            ResumeRepository resumeRepository,
            JobApplicationRepository applicationRepository,
            DtoMapper mapper,
            @Value("${app.upload.dir}") String uploadDir
    ) {
        this.seekerRepository = seekerRepository;
        this.userRepository = userRepository;
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.mapper = mapper;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public JobSeekerProfileResponse getMyProfile() {
        return mapper.toSeekerProfileResponse(getCurrentSeekerProfile());
    }

    @Transactional
    public JobSeekerProfileResponse updateMyProfile(JobSeekerProfileRequest request) {
        JobSeekerProfile profile = getCurrentSeekerProfile();
        User user = profile.getUser();
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
            userRepository.save(user);
        }

        profile.setHeadline(request.getHeadline());
        profile.setSummary(request.getSummary());
        profile.setLocation(request.getLocation());
        profile.setSkills(request.getSkills());
        profile.setExperienceYears(request.getExperienceYears() != null ? request.getExperienceYears() : 0);
        profile.setEducation(request.getEducation());
        profile.setLinkedinUrl(request.getLinkedinUrl());
        profile.setGithubUrl(request.getGithubUrl());
        profile.setExpectedSalary(request.getExpectedSalary());

        return mapper.toSeekerProfileResponse(seekerRepository.save(profile));
    }

    @Transactional
    public ResumeResponse uploadResume(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a PDF file to upload");
        }

        String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf");
        String contentType = file.getContentType();
        if (!originalName.toLowerCase().endsWith(".pdf") ||
                (contentType != null && !contentType.equalsIgnoreCase("application/pdf"))) {
            throw new BadRequestException("Only PDF resumes are allowed");
        }

        JobSeekerProfile profile = getCurrentSeekerProfile();
        try {
            Files.createDirectories(uploadDir);
            String storedName = UUID.randomUUID() + ".pdf";
            Path targetPath = uploadDir.resolve(storedName).normalize();
            if (!targetPath.startsWith(uploadDir)) {
                throw new BadRequestException("Invalid file path");
            }
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            List<Resume> existing = resumeRepository.findByJobSeekerIdOrderByUploadedAtDesc(profile.getId());
            existing.forEach(r -> r.setPrimaryResume(false));
            resumeRepository.saveAll(existing);

            Resume resume = new Resume();
            resume.setJobSeeker(profile);
            resume.setFileName(originalName);
            resume.setStoredFileName(storedName);
            resume.setFilePath(targetPath.toString());
            resume.setContentType("application/pdf");
            resume.setFileSize(file.getSize());
            resume.setPrimaryResume(true);

            return mapper.toResumeResponse(resumeRepository.save(resume));
        } catch (IOException ex) {
            throw new BadRequestException("Could not store resume file: " + ex.getMessage());
        }
    }

    public List<ResumeResponse> getMyResumes() {
        JobSeekerProfile profile = getCurrentSeekerProfile();
        return resumeRepository.findByJobSeekerIdOrderByUploadedAtDesc(profile.getId())
                .stream()
                .map(mapper::toResumeResponse)
                .toList();
    }

    public Resume getResumeEntity(Long resumeId) {
        return resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + resumeId));
    }

    public Resource loadResumeAsResource(Resume resume) {
        try {
            Path filePath = Paths.get(resume.getFilePath()).toAbsolutePath().normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Resume file not found on server");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Invalid resume file path");
        }
    }

    @Transactional
    public void deleteResume(Long resumeId) {
        JobSeekerProfile profile = getCurrentSeekerProfile();
        Resume resume = getResumeEntity(resumeId);
        if (!resume.getJobSeeker().getId().equals(profile.getId())) {
            throw new UnauthorizedException("You cannot delete another candidate's resume");
        }
        boolean wasPrimary = resume.isPrimaryResume();
        List<JobApplication> linkedApps = applicationRepository.findByResumeId(resumeId);
        if (!linkedApps.isEmpty()) {
            linkedApps.forEach(app -> app.setResume(null));
            applicationRepository.saveAll(linkedApps);
        }
        try {
            Files.deleteIfExists(Paths.get(resume.getFilePath()));
        } catch (IOException ignored) {
        }
        resumeRepository.delete(resume);
        if (wasPrimary) {
            List<Resume> remaining = resumeRepository.findByJobSeekerIdOrderByUploadedAtDesc(profile.getId());
            if (!remaining.isEmpty()) {
                remaining.get(0).setPrimaryResume(true);
                resumeRepository.save(remaining.get(0));
            }
        }
    }

    public JobSeekerProfile getCurrentSeekerProfile() {
        String email = SecurityUtils.getCurrentUserEmail();
        return seekerRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Job seeker profile not found"));
    }
}
