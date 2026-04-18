package com.sch.backend.dto.resource;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResourceResponse {

    private Long id;
    private String title;
    private String description;
    private String fileName;
    private String contentType;
    private Long fileSize;
    private Long classCategoryId;
    private String classCategoryName;
    private Long uploadedById;
    private String uploadedByUsername;
    private LocalDateTime createdAt;
}
