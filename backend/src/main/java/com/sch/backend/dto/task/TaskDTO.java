package com.sch.backend.dto.task;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class TaskDTO {
    private Long id;
    private String title;
    private String description;
    private Long groupId;
    private String groupName;
    private Long teacherId;
    private String teacherName;
    private LocalDateTime dueDate;
    private Integer maxScore;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private int submissionCount;
    // For student view: their own submission status
    private String submissionStatus;
    private Integer submissionScore;
}
