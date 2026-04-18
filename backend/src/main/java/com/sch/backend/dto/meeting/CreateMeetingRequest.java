package com.sch.backend.dto.meeting;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateMeetingRequest {

    @NotBlank(message = "Meeting topic is required")
    private String topic;

    private String description;

    @NotNull(message = "Start time is required")
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private LocalDateTime startTime;

    private Integer duration; // in minutes, default 60

    private String timezone = "UTC";

    private Boolean requirePassword = false;

    private String password;

    private Boolean enableWaitingRoom = true;

    private Boolean enableJoinBeforeHost = false;

    /**
     * ID of the group this meeting is associated with (optional)
     * If provided, the meeting will be visible to all students in the group
     */
    private Long groupId;

    /**
     * List of teacher IDs or emails who are allowed to see and join this meeting
     * If empty, only the creator can see the meeting
     */
    private java.util.List<String> allowedTeacherIds; // Can be IDs or emails
}
