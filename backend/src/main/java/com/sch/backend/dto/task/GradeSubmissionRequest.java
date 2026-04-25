package com.sch.backend.dto.task;

import lombok.Data;

@Data
public class GradeSubmissionRequest {
    private Integer score;
    private String feedback;
}
