package com.hirehub.controller;

import com.hirehub.dto.request.ForgotPasswordRequest;
import com.hirehub.dto.request.LoginRequest;
import com.hirehub.dto.request.RegisterRequest;
import com.hirehub.dto.request.ResetPasswordRequest;
import com.hirehub.dto.response.ApiResponse;
import com.hirehub.dto.response.AuthResponse;
import com.hirehub.dto.response.UserSummaryResponse;
import com.hirehub.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Register, Login, Password Reset & Current User")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new Job Seeker or Recruiter")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and return JWT token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Generate a password reset token for an email")
    public ResponseEntity<ApiResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        String resetToken = authService.forgotPassword(request);
        return ResponseEntity.ok(new ApiResponse(
                true,
                "Password reset token generated (valid for 30 minutes)",
                Map.of("resetToken", resetToken)
        ));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using a valid reset token")
    public ResponseEntity<ApiResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(new ApiResponse(true, "Password has been reset successfully"));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user details")
    public ResponseEntity<UserSummaryResponse> getCurrentUser() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }
}
