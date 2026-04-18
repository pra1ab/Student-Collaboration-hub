package com.sch.backend.service;

import com.sch.backend.entity.User;

public interface EmailService {

    void sendVerificationEmail(User user, String token);

    void sendWelcomeEmail(User user);

    /**
     * Send password reset code to user
     */
    void sendPasswordResetEmail(User user, String code);
}
