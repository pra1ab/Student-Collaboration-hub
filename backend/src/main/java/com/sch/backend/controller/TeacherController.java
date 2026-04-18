package com.sch.backend.controller;

import com.sch.backend.dto.user.UserResponse;
import com.sch.backend.entity.ClassCategory;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.repository.ClassCategoryRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Teacher endpoints: list students and assign them to class categories.
 * Teachers can only assign students to classes they own; admin can assign to any class.
 */
@RestController
@RequestMapping("/api/teacher")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
@CrossOrigin(origins = "*", maxAge = 3600)
public class TeacherController {

    private final UserRepository userRepository;
    private final ClassCategoryRepository classCategoryRepository;

    @GetMapping("/students")
    public ResponseEntity<List<UserResponse>> getStudents() {
        List<User> students = userRepository.findByRoleNameInWithClassCategories(List.of(Role.RoleType.ROLE_STUDENT));
        List<UserResponse> list = students.stream().map(this::mapToUserResponse).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PutMapping("/students/{userId}/class-categories")
    public ResponseEntity<UserResponse> updateStudentClassCategories(
            @PathVariable Long userId,
            @RequestBody List<Long> classCategoryIds) {
        CustomUserDetails currentUserDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(currentUserDetails.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getRole() == null || user.getRole().getName() != Role.RoleType.ROLE_STUDENT) {
            throw new IllegalArgumentException("User is not a student");
        }

        List<ClassCategory> requested = classCategoryRepository.findAllById(classCategoryIds != null ? classCategoryIds : List.of());
        List<ClassCategory> allowed;
        if (currentUser.getRole() != null && currentUser.getRole().getName() == Role.RoleType.ROLE_ADMIN) {
            allowed = requested;
        } else {
            allowed = requested.stream()
                    .filter(c -> c.getCreatedBy() != null && c.getCreatedBy().getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        }
        user.setClassCategories(allowed);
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
