package com.sch.backend.controller;

import com.sch.backend.dto.auth.AuthResponse;
import com.sch.backend.dto.auth.ForgotPasswordRequest;
import com.sch.backend.dto.auth.LoginRequest;
import com.sch.backend.dto.auth.MessageResponse;
import com.sch.backend.dto.auth.RegisterRequest;
import com.sch.backend.dto.auth.ResetPasswordRequest;
import com.sch.backend.dto.auth.VerifyResetCodeRequest;
import com.sch.backend.dto.user.UserResponse;
import com.sch.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * AuthController - REST endpoints for authentication
 * Following Single Responsibility - handles only authentication endpoints
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    private final AuthService authService;

    /**
     * Register a new user
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        log.info("Registration request received for username: {}", registerRequest.getUsername());
        UserResponse response = authService.register(registerRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Authenticate user and get JWT token
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        log.info("Login request received for: {}", loginRequest.getUsernameOrEmail());
        AuthResponse response = authService.login(loginRequest);
        return ResponseEntity.ok(response);
    }

    /**
     * Get current authenticated user
     * GET /api/auth/me
     */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser() {
        log.info("Get current user request received");
        UserResponse response = authService.getCurrentUser();
        return ResponseEntity.ok(response);
    }

    /**
     * Validate JWT token
     * POST /api/auth/validate
     */
    @PostMapping("/validate")
    public ResponseEntity<MessageResponse> validateToken(@RequestParam String token) {
        log.info("Token validation request received");
        Boolean isValid = authService.validateToken(token);
        
        if (isValid) {
            return ResponseEntity.ok(new MessageResponse("Token is valid", true));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new MessageResponse("Token is invalid or expired", false));
        }
    }

    /**
     * Logout endpoint (client-side token removal)
     * POST /api/auth/logout
     */
    @PostMapping("/logout")
    public ResponseEntity<MessageResponse> logout() {
        log.info("Logout request received");
        return ResponseEntity.ok(new MessageResponse("Logged out successfully"));
    }

    /**
     * Verify email with code
     * POST /api/auth/verify-email
     */
    @PostMapping("/verify-email")
    public ResponseEntity<MessageResponse> verifyEmail(@RequestParam String email, @RequestParam String code) {
        log.info("Email verification request received for: {}", email);
        authService.verifyEmail(email, code);
        return ResponseEntity.ok(new MessageResponse("Email verified successfully! You can now login.", true));
    }

    /**
     * Resend verification email
     * POST /api/auth/resend-verification
     */
    @PostMapping("/resend-verification")
    public ResponseEntity<MessageResponse> resendVerificationEmail(@RequestParam String email) {
        log.info("Resend verification email request for: {}", email);
        authService.resendVerificationEmail(email);
        return ResponseEntity.ok(new MessageResponse("Verification code sent successfully. Please check your inbox.", true));
    }

    /**
     * Request password reset - sends verification code to email
     * POST /api/auth/forgot-password
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        log.info("Password reset request received for email: {}", request.getEmail());
        authService.forgotPassword(request.getEmail());
        return ResponseEntity.ok(new MessageResponse("Password reset code sent successfully. Please check your inbox.", true));
    }

    /**
     * Verify password reset code
     * POST /api/auth/verify-reset-code
     */
    @PostMapping("/verify-reset-code")
    public ResponseEntity<MessageResponse> verifyResetCode(@Valid @RequestBody VerifyResetCodeRequest request) {
        log.info("Password reset code verification request for email: {}", request.getEmail());
        authService.verifyResetCode(request.getEmail(), request.getCode());
        return ResponseEntity.ok(new MessageResponse("Reset code verified successfully. You can now reset your password.", true));
    }

    /**
     * Reset password with new password after code verification
     * POST /api/auth/reset-password
     */
    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        log.info("Password reset request for email: {}", request.getEmail());
        authService.resetPassword(request.getEmail(), request.getCode(), request.getNewPassword());
        return ResponseEntity.ok(new MessageResponse("Password reset successfully! You can now login with your new password.", true));
    }
}
