package com.sch.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for GroupResource entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupResourceDTO {
    private Long id;
    private String title;
    private String description;
    private String fileUrl;
    private String fileType;
    private Long groupId;
    private String groupName;
    private Long uploadedById;
    private String uploadedByName;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
