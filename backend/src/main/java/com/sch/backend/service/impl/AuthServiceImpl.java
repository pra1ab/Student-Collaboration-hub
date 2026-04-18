package com.sch.backend.service.impl;

import com.sch.backend.dto.auth.AuthResponse;
import com.sch.backend.dto.auth.LoginRequest;
import com.sch.backend.dto.auth.RegisterRequest;
import com.sch.backend.dto.user.UserResponse;
import com.sch.backend.entity.EmailVerificationToken;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.exception.BadRequestException;
import com.sch.backend.exception.ResourceAlreadyExistsException;
import com.sch.backend.exception.ResourceNotFoundException;
import com.sch.backend.entity.PasswordResetToken;
import com.sch.backend.repository.EmailVerificationTokenRepository;
import com.sch.backend.repository.PasswordResetTokenRepository;
import com.sch.backend.repository.RoleRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.security.CustomUserDetails;
import com.sch.backend.security.jwt.JwtUtils;
import com.sch.backend.service.AuthService;
import com.sch.backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final EmailService emailService;


    @Override
    @Transactional
    public UserResponse register(RegisterRequest registerRequest) {
        log.debug("Registering new user: {}", registerRequest.getUsername());

        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new ResourceAlreadyExistsException("Username is already taken");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new ResourceAlreadyExistsException("Email is already in use");
        }

        User user = new User();
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setFirstName(registerRequest.getFirstName());
        user.setLastName(registerRequest.getLastName());
        user.setPhoneNumber(registerRequest.getPhoneNumber());
        user.setIsActive(true);
        user.setIsEmailVerified(false);
        user.setIsAccountNonLocked(true);

        // Assign role
        Role role;
        if (registerRequest.getRole() != null && !registerRequest.getRole().isEmpty()) {
            Role.RoleType roleType = Role.RoleType.valueOf(registerRequest.getRole());
            role = roleRepository.findByName(roleType)
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + registerRequest.getRole()));
        } else {
            // Default role is STUDENT
            role = roleRepository.findByName(Role.RoleType.ROLE_STUDENT)
                    .orElseThrow(() -> new ResourceNotFoundException("Default role STUDENT not found"));
        }
        user.setRole(role);

        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getUsername());

        // Create and send verification email
        EmailVerificationToken verificationToken = new EmailVerificationToken(savedUser);
        tokenRepository.save(verificationToken);
        emailService.sendVerificationEmail(savedUser, verificationToken.getCode());

        return mapToUserResponse(savedUser);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest loginRequest) {
        log.debug("Authenticating user: {}", loginRequest.getUsernameOrEmail());

        // Check if email is verified for local users
        User userToCheck = userRepository.findByUsernameOrEmail(
                loginRequest.getUsernameOrEmail(), 
                loginRequest.getUsernameOrEmail()
        ).orElse(null);
        
        if (userToCheck != null && 
            userToCheck.getProvider() == User.AuthProvider.LOCAL && 
            !userToCheck.getIsEmailVerified()) {
            // Include email in error message for frontend to extract
            throw new BadRequestException("EMAIL_NOT_VERIFIED:" + userToCheck.getEmail() + ":Please verify your email before logging in. Check your inbox for the verification code.");
        }

        // Authenticate user
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsernameOrEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        String jwt = jwtUtils.generateJwtToken(authentication);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        // Update last login timestamp
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        // Extract role
        String role = userDetails.getAuthorities().stream()
                .findFirst()
                .map(item -> item.getAuthority())
                .orElse("ROLE_STUDENT");

        log.info("User authenticated successfully: {}", userDetails.getUsername());

        return new AuthResponse(
                jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                role
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResourceNotFoundException("No authenticated user found");
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return mapToUserResponse(user);
    }
    @Override
    public Boolean validateToken(String token) {
        return jwtUtils.validateJwtToken(token);
    }

    @Override
    @Transactional
    public void verifyEmail(String email, String code) {
        EmailVerificationToken verificationToken = tokenRepository.findByUserEmail(email)
                .orElseThrow(() -> new BadRequestException("No verification code found for this email. Please request a new one."));

        if (verificationToken.isExpired()) {
            tokenRepository.delete(verificationToken);
            throw new BadRequestException("Verification code has expired. Please request a new one.");
        }

        if (!verificationToken.getCode().equals(code)) {
            throw new BadRequestException("Invalid verification code. Please check and try again.");
        }

        User user = verificationToken.getUser();
        user.setIsEmailVerified(true);
        userRepository.save(user);

        // Delete the used token
        tokenRepository.delete(verificationToken);

        // Send welcome email
        emailService.sendWelcomeEmail(user);

        log.info("Email verified successfully for user: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void resendVerificationEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (user.getIsEmailVerified()) {
            throw new BadRequestException("Email is already verified");
        }

        if (user.getProvider() != User.AuthProvider.LOCAL) {
            throw new BadRequestException("OAuth users don't need email verification");
        }

        // Delete existing token if any
        tokenRepository.findByUser(user).ifPresent(tokenRepository::delete);

        // Create new token
        EmailVerificationToken verificationToken = new EmailVerificationToken(user);
        tokenRepository.save(verificationToken);

        // Send verification email
        emailService.sendVerificationEmail(user, verificationToken.getCode());

        log.info("Verification email resent to: {}", email);
    }

    private UserResponse mapToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setProfilePicture(user.getProfilePicture());
        response.setIsActive(user.getIsActive());
        response.setIsEmailVerified(user.getIsEmailVerified());
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLoginAt(user.getLastLoginAt());

        response.setRole(user.getRole().getName().name());

        return response;
    }

    @Override
    @Transactional
    public void forgotPassword(String email) {
        log.debug("Password reset request for email: {}", email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Only allow password reset for LOCAL users (not OAuth users)
        if (user.getProvider() != User.AuthProvider.LOCAL) {
            throw new BadRequestException("Password reset is only available for accounts registered with email and password. Please use your OAuth provider to sign in.");
        }

        // Delete existing password reset token if any
        passwordResetTokenRepository.findByUser(user).ifPresent(passwordResetTokenRepository::delete);

        // Create new password reset token
        PasswordResetToken resetToken = new PasswordResetToken(user);
        passwordResetTokenRepository.save(resetToken);

        // Send password reset email
        emailService.sendPasswordResetEmail(user, resetToken.getCode());

        log.info("Password reset code sent to: {}", email);
    }

    @Override
    @Transactional
    public void verifyResetCode(String email, String code) {
        log.debug("Verifying password reset code for email: {}", email);

        PasswordResetToken resetToken = passwordResetTokenRepository.findByUserEmail(email)
                .orElseThrow(() -> new BadRequestException("No password reset code found for this email. Please request a new one."));

        if (resetToken.isExpired()) {
            passwordResetTokenRepository.delete(resetToken);
            throw new BadRequestException("Password reset code has expired. Please request a new one.");
        }

        if (!resetToken.getCode().equals(code)) {
            throw new BadRequestException("Invalid password reset code. Please check and try again.");
        }

        log.info("Password reset code verified successfully for email: {}", email);
    }

    @Override
    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        log.debug("Resetting password for email: {}", email);

        // Verify the code first
        verifyResetCode(email, code);

        // Get the token again (since verifyResetCode doesn't delete it, we need to get it)
        PasswordResetToken resetToken = passwordResetTokenRepository.findByUserEmail(email)
                .orElseThrow(() -> new BadRequestException("Password reset code not found. Please request a new one."));

        // Get user and update password
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Delete the used token
        passwordResetTokenRepository.delete(resetToken);

        log.info("Password reset successfully for user: {}", user.getEmail());
    }

    @Override
    @Transactional
    public UserResponse registerTeacher(RegisterRequest registerRequest) {
        log.debug("Registering new teacher: {}", registerRequest.getUsername());

        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new ResourceAlreadyExistsException("Username is already taken");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new ResourceAlreadyExistsException("Email is already in use");
        }

        User user = new User();
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setFirstName(registerRequest.getFirstName());
        user.setLastName(registerRequest.getLastName());
        user.setPhoneNumber(registerRequest.getPhoneNumber());
        user.setIsActive(true);
        // Email not verified - teacher needs to verify their email
        user.setIsEmailVerified(false);
        user.setIsAccountNonLocked(true);
        user.setProvider(User.AuthProvider.LOCAL);

        // Assign TEACHER role
        Role role = roleRepository.findByName(Role.RoleType.ROLE_TEACHER)
                .orElseThrow(() -> new ResourceNotFoundException("TEACHER role not found"));
        user.setRole(role);

        User savedUser = userRepository.save(user);
        log.info("Teacher registered successfully: {}", savedUser.getUsername());

        // Create and send verification email
        EmailVerificationToken verificationToken = new EmailVerificationToken(savedUser);
        tokenRepository.save(verificationToken);
        emailService.sendVerificationEmail(savedUser, verificationToken.getCode());

        return mapToUserResponse(savedUser);
    }
}
