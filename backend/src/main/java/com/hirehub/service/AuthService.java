package com.hirehub.service;

import com.hirehub.dto.request.ForgotPasswordRequest;
import com.hirehub.dto.request.LoginRequest;
import com.hirehub.dto.request.RegisterRequest;
import com.hirehub.dto.request.ResetPasswordRequest;
import com.hirehub.dto.response.AuthResponse;
import com.hirehub.dto.response.UserSummaryResponse;
import com.hirehub.entity.*;
import com.hirehub.entity.enums.RoleName;
import com.hirehub.exception.BadRequestException;
import com.hirehub.exception.DuplicateResourceException;
import com.hirehub.exception.ResourceNotFoundException;
import com.hirehub.repository.*;
import com.hirehub.security.JwtTokenProvider;
import com.hirehub.security.SecurityUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JobSeekerProfileRepository seekerProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final DtoMapper mapper;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            JobSeekerProfileRepository seekerProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            CompanyRepository companyRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            DtoMapper mapper
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.seekerProfileRepository = seekerProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.mapper = mapper;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with email " + normalizedEmail + " already exists");
        }

        RoleName roleName = resolvePublicRole(request.getRole());
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role not configured: " + roleName));

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(role);
        user.setActive(true);
        user = userRepository.save(user);

        if (roleName == RoleName.ROLE_JOB_SEEKER) {
            JobSeekerProfile profile = new JobSeekerProfile();
            profile.setUser(user);
            profile.setExperienceYears(0);
            seekerProfileRepository.save(profile);
        } else if (roleName == RoleName.ROLE_RECRUITER) {
            RecruiterProfile profile = new RecruiterProfile();
            profile.setUser(user);
            profile.setVerified(true);
            if (request.getCompanyName() != null && !request.getCompanyName().isBlank()) {
                String compName = request.getCompanyName().trim();
                Company company = companyRepository.findByNameIgnoreCase(compName)
                        .orElseGet(() -> {
                            Company c = new Company();
                            c.setName(compName);
                            return companyRepository.save(c);
                        });
                profile.setCompany(company);
            }
            recruiterProfileRepository.save(profile);
        }

        String token = jwtTokenProvider.generateToken(user.getEmail(), role.getName().name());
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), role.getName().name());
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new BadRequestException("Your account has been deactivated. Contact support.");
        }

        String roleName = user.getRole().getName().name();
        String token = jwtTokenProvider.generateToken(user.getEmail(), roleName);
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), roleName);
    }

    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + normalizedEmail));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);
        return token;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Password reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public UserSummaryResponse getCurrentUser() {
        String email = SecurityUtils.getCurrentUserEmail();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapper.toUserSummaryResponse(user);
    }

    private RoleName resolvePublicRole(String roleInput) {
        String cleaned = roleInput.trim().toUpperCase();
        return switch (cleaned) {
            case "JOB_SEEKER", "ROLE_JOB_SEEKER" -> RoleName.ROLE_JOB_SEEKER;
            case "RECRUITER", "ROLE_RECRUITER" -> RoleName.ROLE_RECRUITER;
            default -> throw new BadRequestException("Registration role must be JOB_SEEKER or RECRUITER");
        };
    }
}
