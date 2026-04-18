package com.sch.backend.dto.meeting;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeetingResponse {

    private Long id;
    private String topic;
    private String description;
    private LocalDateTime startTime;
    private Integer duration;
    private String joinUrl;
    private String startUrl;
    private String meetingId;
    private String password;
    private String hostEmail;
    private LocalDateTime createdAt;
    
    /**
     * Group information if the meeting is associated with a group
     */
    private Long groupId;
    private String groupName;
    
    /**
     * List of emails of teachers who are allowed to see and join this meeting
     */
    private java.util.List<String> allowedTeacherEmails;
}
