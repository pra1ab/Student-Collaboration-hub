package com.sch.backend.controller;

import com.sch.backend.dto.meeting.CreateMeetingRequest;
import com.sch.backend.dto.meeting.MeetingResponse;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.security.CustomUserDetails;
import com.sch.backend.service.ZoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Meeting Controller - Handles Zoom meeting operations
 */
@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class MeetingController {

    private final ZoomService zoomService;
    private final UserRepository userRepository;

    /**
     * Create a new Zoom meeting (Teacher only)
     * POST /api/meetings
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<MeetingResponse> createMeeting(@Valid @RequestBody CreateMeetingRequest request) {
        log.info("Creating Zoom meeting: {}", request.getTopic());
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        MeetingResponse response = zoomService.createMeeting(request, userDetails.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get all meetings for the current user (Teacher, Admin or Student)
     * GET /api/meetings
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN', 'STUDENT')")
    public ResponseEntity<List<MeetingResponse>> getUserMeetings() {
        log.info("Fetching meetings for current user");
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        List<MeetingResponse> meetings = zoomService.getUserMeetings(userDetails.getEmail());
        return ResponseEntity.ok(meetings);
    }

    /**
     * Get meeting details by meeting ID (creator or allowed teachers can access)
     * GET /api/meetings/{meetingId}
     */
    @GetMapping("/{meetingId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<MeetingResponse> getMeeting(@PathVariable Long meetingId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        MeetingResponse response = zoomService.getMeeting(meetingId);
        
        // Security check: Only creator or allowed teachers can access
        boolean isCreator = response.getHostEmail().equals(userDetails.getEmail());
        boolean isAllowedTeacher = response.getAllowedTeacherEmails() != null && 
                                   response.getAllowedTeacherEmails().contains(userDetails.getEmail());
        
        if (!isCreator && !isAllowedTeacher) {
            throw new RuntimeException("Access denied: You don't have permission to view this meeting");
        }
        
        return ResponseEntity.ok(response);
    }

    /**
     * Update an existing meeting (only creator can update)
     * PUT /api/meetings/{meetingId}
     */
    @PutMapping("/{meetingId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<MeetingResponse> updateMeeting(
            @PathVariable Long meetingId,
            @Valid @RequestBody CreateMeetingRequest request) {
        log.info("Updating meeting: {}", meetingId);
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        MeetingResponse response = zoomService.updateMeeting(meetingId, request, userDetails.getEmail());
        return ResponseEntity.ok(response);
    }

    /**
     * Get all teachers for meeting sharing selection
     * GET /api/meetings/teachers
     */
    @GetMapping("/teachers")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAllTeachers() {
        log.info("Fetching all teachers for meeting sharing");
        
        // Get all users with TEACHER or ADMIN role
        List<User> teachers = userRepository.findByRoleNameIn(
            List.of(Role.RoleType.ROLE_TEACHER, Role.RoleType.ROLE_ADMIN)
        );
        
        // Convert to simple DTO for frontend
        List<Map<String, Object>> teacherList = teachers.stream()
            .map(teacher -> {
                Map<String, Object> teacherInfo = new HashMap<>();
                teacherInfo.put("id", teacher.getId());
                teacherInfo.put("email", teacher.getEmail());
                teacherInfo.put("username", teacher.getUsername());
                teacherInfo.put("firstName", teacher.getFirstName());
                teacherInfo.put("lastName", teacher.getLastName());
                String fullName = ((teacher.getFirstName() != null ? teacher.getFirstName() : "") + 
                    " " + (teacher.getLastName() != null ? teacher.getLastName() : "")).trim();
                teacherInfo.put("fullName", fullName);
                return teacherInfo;
            })
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(teacherList);
    }
}
