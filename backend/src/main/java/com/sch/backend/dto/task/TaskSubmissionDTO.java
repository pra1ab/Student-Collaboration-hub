package com.sch.backend.dto.task;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class TaskSubmissionDTO {
    private Long id;
    private Long taskId;
    private String taskTitle;
    private Long studentId;
    private String studentFirstName;
    private String studentLastName;
    private String studentEmail;
    private String content;
    private String fileUrl;
    private boolean hasFile;
    private LocalDateTime submittedAt;
    private Integer score;
    private String feedback;
    private String status;
    private LocalDateTime updatedAt;
}
