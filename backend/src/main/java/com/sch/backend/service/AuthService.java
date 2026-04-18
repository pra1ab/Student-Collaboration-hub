package com.sch.backend.service;

import com.sch.backend.dto.auth.AuthResponse;
import com.sch.backend.dto.auth.LoginRequest;
import com.sch.backend.dto.auth.RegisterRequest;
import com.sch.backend.dto.user.UserResponse;

/**
 * AuthService Interface - Authentication service abstraction
 * Following Interface Segregation and Dependency Inversion Principles
 */
public interface AuthService {

    /**
     * Register a new user
     */
    UserResponse register(RegisterRequest registerRequest);

    /**
     * Authenticate user and generate JWT token
     */
    AuthResponse login(LoginRequest loginRequest);

    /**
     * Get current authenticated user
     */
    UserResponse getCurrentUser();

    /**
     * Validate JWT token
     */
    Boolean validateToken(String token);

    /**
     * Verify email with code
     */
    void verifyEmail(String email, String code);

    /**
     * Resend verification email
     */
    void resendVerificationEmail(String email);

    /**
     * Request password reset - sends verification code to email
     */
    void forgotPassword(String email);

    /**
     * Verify password reset code
     */
    void verifyResetCode(String email, String code);

    /**
     * Reset password with new password after code verification
     */
    void resetPassword(String email, String code, String newPassword);

    /**
     * Register a teacher (admin only) - email is auto-verified
     */
    UserResponse registerTeacher(RegisterRequest registerRequest);
}
