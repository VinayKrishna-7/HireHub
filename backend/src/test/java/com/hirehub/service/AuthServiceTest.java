package com.hirehub.service;

import com.hirehub.dto.request.RegisterRequest;
import com.hirehub.dto.response.AuthResponse;
import com.hirehub.entity.JobSeekerProfile;
import com.hirehub.entity.Role;
import com.hirehub.entity.User;
import com.hirehub.entity.enums.RoleName;
import com.hirehub.exception.DuplicateResourceException;
import com.hirehub.repository.*;
import com.hirehub.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private JobSeekerProfileRepository seekerProfileRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private CompanyRepository companyRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtTokenProvider jwtTokenProvider;
    @Mock private DtoMapper mapper;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_jobSeeker_shouldCreateUserAndProfileAndReturnJwt() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Riya Verma");
        req.setEmail("riya@example.com");
        req.setPassword("secret123");
        req.setRole("JOB_SEEKER");

        Role role = new Role(RoleName.ROLE_JOB_SEEKER);
        when(userRepository.existsByEmail("riya@example.com")).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_JOB_SEEKER)).thenReturn(Optional.of(role));
        when(passwordEncoder.encode("secret123")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(jwtTokenProvider.generateToken("riya@example.com", "ROLE_JOB_SEEKER")).thenReturn("jwt-token");

        AuthResponse response = authService.register(req);

        assertEquals("jwt-token", response.getToken());
        assertEquals("ROLE_JOB_SEEKER", response.getRole());
        verify(seekerProfileRepository, times(1)).save(any(JobSeekerProfile.class));
    }

    @Test
    void register_duplicateEmail_shouldThrowConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Riya Verma");
        req.setEmail("riya@example.com");
        req.setPassword("secret123");
        req.setRole("JOB_SEEKER");

        when(userRepository.existsByEmail("riya@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }
}
