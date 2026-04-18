package com.sch.backend.service.impl;

import com.sch.backend.entity.User;
import com.sch.backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

/**
 * Email Service Implementation
 * Handles sending emails for verification, password reset, etc.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    @Async
    public void sendVerificationEmail(User user, String code) {
        String subject = "Your Verification Code - Student Collaboration Hub";
        String htmlContent = buildVerificationEmailHtml(user.getFirstName(), code);

        try {
            sendHtmlEmail(user.getEmail(), subject, htmlContent);
            log.info("Verification email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send verification email to: {}", user.getEmail(), e);
            // Fallback to simple email
            sendSimpleVerificationEmail(user, code);
        }
    }

    private void sendSimpleVerificationEmail(User user, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(user.getEmail());
        message.setSubject("Your Verification Code - Student Collaboration Hub");
        message.setText(
            "Hello " + (user.getFirstName() != null ? user.getFirstName() : user.getUsername()) + ",\n\n" +
            "Thank you for registering with Student Collaboration Hub!\n\n" +
            "Your verification code is: " + code + "\n\n" +
            "This code will expire in 15 minutes.\n\n" +
            "If you did not create an account, please ignore this email.\n\n" +
            "Best regards,\n" +
            "Student Collaboration Hub Team"
        );
        
        try {
            mailSender.send(message);
            log.info("Simple verification email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send simple verification email to: {}", user.getEmail(), e);
        }
    }

    @Override
    @Async
    public void sendPasswordResetEmail(User user, String code) {
        String subject = "Password Reset Code - Student Collaboration Hub";
        String htmlContent = buildPasswordResetEmailHtml(user.getFirstName(), code);

        try {
            sendHtmlEmail(user.getEmail(), subject, htmlContent);
            log.info("Password reset email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", user.getEmail(), e);
            // Fallback to simple email
            sendSimplePasswordResetEmail(user, code);
        }
    }

    private void sendSimplePasswordResetEmail(User user, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(user.getEmail());
        message.setSubject("Password Reset Code - Student Collaboration Hub");
        message.setText(
            "Hello " + (user.getFirstName() != null ? user.getFirstName() : user.getUsername()) + ",\n\n" +
            "We received a request to reset your password.\n\n" +
            "Your password reset code is: " + code + "\n\n" +
            "This code will expire in 15 minutes.\n\n" +
            "If you did not request a password reset, please ignore this email.\n\n" +
            "Best regards,\n" +
            "Student Collaboration Hub Team"
        );
        
        try {
            mailSender.send(message);
            log.info("Simple password reset email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send simple password reset email to: {}", user.getEmail(), e);
        }
    }

    @Override
    @Async
    public void sendWelcomeEmail(User user) {
        String subject = "Welcome to Student Collaboration Hub!";
        String htmlContent = buildWelcomeEmailHtml(user.getFirstName());

        try {
            sendHtmlEmail(user.getEmail(), subject, htmlContent);
            log.info("Welcome email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send welcome email to: {}", user.getEmail(), e);
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        
        mailSender.send(message);
    }

    private String buildVerificationEmailHtml(String name, String code) {
        String displayName = name != null ? name : "there";
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .code-box { background: #667eea; color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px 40px; border-radius: 10px; text-align: center; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>📚 Student Collaboration Hub</h1>
                    </div>
                    <div class="content">
                        <h2>Hello %s!</h2>
                        <p>Thank you for registering with Student Collaboration Hub!</p>
                        <p>Please use the following verification code to verify your email address:</p>
                        <div class="code-box">%s</div>
                        <p style="text-align: center; color: #666;">Enter this code on the verification page</p>
                        <p><strong>⏰ This code will expire in 15 minutes.</strong></p>
                        <p>If you did not create an account, please ignore this email.</p>
                    </div>
                    <div class="footer">
                        <p>© 2026 Student Collaboration Hub. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(displayName, code);
    }

    private String buildPasswordResetEmailHtml(String name, String code) {
        String displayName = name != null ? name : "there";
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #e53e3e 0%%, #c53030 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .code-box { background: #e53e3e; color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px 40px; border-radius: 10px; text-align: center; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Password Reset</h1>
                    </div>
                    <div class="content">
                        <h2>Hello %s!</h2>
                        <p>We received a request to reset your password.</p>
                        <p>Please use the following verification code to reset your password:</p>
                        <div class="code-box">%s</div>
                        <p style="text-align: center; color: #666;">Enter this code on the password reset page</p>
                        <p><strong>⏰ This code will expire in 15 minutes.</strong></p>
                        <p>If you did not request a password reset, please ignore this email.</p>
                    </div>
                    <div class="footer">
                        <p>© 2026 Student Collaboration Hub. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(displayName, code);
    }

    private String buildWelcomeEmailHtml(String name) {
        String displayName = name != null ? name : "there";
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; background: #48bb78; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Welcome!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello %s!</h2>
                        <p>Your email has been verified successfully!</p>
                        <p>Welcome to Student Collaboration Hub - your one-stop platform for collaborative learning.</p>
                        <p>Here's what you can do:</p>
                        <ul>
                            <li>📚 Join or create study groups</li>
                            <li>💬 Chat with fellow students</li>
                            <li>📁 Share resources and materials</li>
                            <li>📅 Track deadlines and tasks</li>
                        </ul>
                        <p style="text-align: center;">
                            <a href="http://localhost:5173/login" class="button" style="color: white;">Get Started</a>
                        </p>
                    </div>
                    <div class="footer">
                        <p>© 2026 Student Collaboration Hub. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(displayName);
    }
}
