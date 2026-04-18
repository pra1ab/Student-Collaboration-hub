package com.sch.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for creating/updating group resources
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupResourceRequest {
    @NotBlank(message = "Resource title is required")
    private String title;

    private String description;

    @NotBlank(message = "File URL is required")
    private String fileUrl;

    private String fileType; // pdf, document, video, link, etc.

    @NotNull(message = "Group ID is required")
    private Long groupId;
}
