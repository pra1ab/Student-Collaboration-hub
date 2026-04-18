package com.sch.backend.dto.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String profilePicture;
    private Boolean isActive;
    private Boolean isEmailVerified;
    private String role;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
    /** Class category IDs (for students); used for resource access. */
    private List<Long> classCategoryIds;
}
