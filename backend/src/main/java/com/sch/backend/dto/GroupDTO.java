package com.sch.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO for Group entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupDTO {
    private Long id;
    private String name;
    private String description;
    private String teacherName;
    private Long teacherId;
    private Boolean isActive;
    private Integer studentCount;
    private Integer resourceCount;
    private List<StudentDTO> students;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
