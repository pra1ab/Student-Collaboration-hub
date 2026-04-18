package com.sch.backend.controller;

import com.sch.backend.dto.auth.RegisterRequest;
import com.sch.backend.dto.user.UserResponse;
import com.sch.backend.entity.ClassCategory;
import com.sch.backend.entity.User;
import com.sch.backend.repository.ClassCategoryRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * AdminController - Admin-only endpoints
 * Protected by ROLE_ADMIN
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {

    private final UserRepository userRepository;
    private final ClassCategoryRepository classCategoryRepository;
    private final AuthService authService;

    /**
     * Test endpoint to verify admin access
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, String>> testAdminAccess() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Admin access verified!");
        response.put("status", "success");
        return ResponseEntity.ok(response);
    }

    /**
     * Get all users (admin only)
     */
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<User> users = userRepository.findAllWithClassCategories();
        List<UserResponse> userResponses = users.stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(userResponses);
    }

    /**
     * Get dashboard stats
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("activeUsers", userRepository.findAll().stream()
                .filter(User::getIsActive)
                .count());
        return ResponseEntity.ok(stats);
    }

    /**
     * Register a new teacher (admin only)
     * POST /api/admin/register-teacher
     */
    @PostMapping("/register-teacher")
    public ResponseEntity<UserResponse> registerTeacher(@Valid @RequestBody RegisterRequest registerRequest) {
        // Ensure the role is set to TEACHER
        registerRequest.setRole("ROLE_TEACHER");
        UserResponse response = authService.registerTeacher(registerRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Update a user's class categories (e.g. assign student to classes).
     * PUT /api/admin/users/{userId}/class-categories
     */
    @PutMapping("/users/{userId}/class-categories")
    public ResponseEntity<UserResponse> updateUserClassCategories(
            @PathVariable Long userId,
            @RequestBody List<Long> classCategoryIds) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        List<ClassCategory> categories = classCategoryRepository.findAllById(classCategoryIds != null ? classCategoryIds : List.of());
        user.setClassCategories(categories);
        userRepository.save(user);
        return ResponseEntity.ok(mapToUserResponse(user));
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
        response.setRole(user.getRole().getName().name());
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLoginAt(user.getLastLoginAt());
        response.setClassCategoryIds(user.getClassCategories() != null
                ? user.getClassCategories().stream().map(ClassCategory::getId).collect(Collectors.toList())
                : List.of());
        return response;
    }
}
