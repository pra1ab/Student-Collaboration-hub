package com.sch.backend.dto.whiteboard;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhiteboardResponse {

    private Long id;
    private Long classCategoryId;
    private String classCategoryName;
    private String content;
    private Boolean allowStudentEdit;
    private Boolean canEdit;
    private LocalDateTime updatedAt;
}
