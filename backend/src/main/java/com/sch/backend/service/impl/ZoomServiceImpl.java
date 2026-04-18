package com.sch.backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sch.backend.dto.meeting.CreateMeetingRequest;
import com.sch.backend.dto.meeting.MeetingResponse;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.Meeting;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.MeetingRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.ZoomService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.HttpClientErrorException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import jakarta.annotation.PostConstruct;

/**
 * Zoom Service Implementation
 * Integrates with Zoom API to create and manage meetings
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ZoomServiceImpl implements ZoomService {

    @Value("${zoom.api.key:}")
    private String zoomApiKey;

    @Value("${zoom.api.secret:}")
    private String zoomApiSecret;

    @Value("${zoom.account.id:}")
    private String zoomAccountId;
    
    @PostConstruct
    public void init() {
        // Trim any whitespace from credentials
        if (zoomApiKey != null) zoomApiKey = zoomApiKey.trim();
        if (zoomApiSecret != null) zoomApiSecret = zoomApiSecret.trim();
        if (zoomAccountId != null) zoomAccountId = zoomAccountId.trim();
        
        // Log credentials status (without exposing secrets)
        log.info("Zoom API Configuration initialized");
        log.debug("Zoom Account ID: {}", zoomAccountId);
        log.debug("Zoom Client ID (first 10 chars): {}", 
            zoomApiKey != null && zoomApiKey.length() > 10 ? zoomApiKey.substring(0, 10) + "..." : "NOT SET");
        log.debug("Zoom Client Secret (first 10 chars): {}", 
            zoomApiSecret != null && zoomApiSecret.length() > 10 ? zoomApiSecret.substring(0, 10) + "..." : "NOT SET");
    }

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;
    private final GroupRepository groupRepository;

    private static final String ZOOM_TOKEN_URL = "https://zoom.us/oauth/token";
    private static final String ZOOM_API_BASE_URL = "https://api.zoom.us/v2";

    /**
     * Get Zoom access token using OAuth
     * For Server-to-Server OAuth, we use Client ID and Client Secret
     */
    private String getAccessToken() {
        try {
            // Validate credentials are set
            if (zoomApiKey == null || zoomApiKey.trim().isEmpty()) {
                throw new RuntimeException("Zoom API Key (Client ID) is not configured. Please check application.properties");
            }
            if (zoomApiSecret == null || zoomApiSecret.trim().isEmpty()) {
                throw new RuntimeException("Zoom API Secret (Client Secret) is not configured. Please check application.properties");
            }
            if (zoomAccountId == null || zoomAccountId.trim().isEmpty()) {
                throw new RuntimeException("Zoom Account ID is not configured. Please check application.properties");
            }
            
            // Warn if key and secret are the same (common mistake)
            if (zoomApiKey.equals(zoomApiSecret)) {
                log.warn("Zoom API Key and Secret are the same. This is likely incorrect. Please verify your credentials.");
            }

            // For Server-to-Server OAuth, use Client ID:Client Secret for Basic auth
            String credentials = Base64.getEncoder().encodeToString(
                    (zoomApiKey + ":" + zoomApiSecret).getBytes()
            );

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Basic " + credentials);
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            // For Server-to-Server OAuth, use account_credentials grant type with account_id
            String body = "grant_type=account_credentials&account_id=" + zoomAccountId;

            HttpEntity<String> request = new HttpEntity<>(body, headers);
            
            log.info("Requesting Zoom access token with Account ID: {}", zoomAccountId);
            log.debug("Request body: {}", body);
            
            // Use ParameterizedTypeReference to properly deserialize JSON response as Map
            ParameterizedTypeReference<Map<String, Object>> responseType = 
                new ParameterizedTypeReference<Map<String, Object>>() {};
            
            ResponseEntity<Map<String, Object>> response;
            try {
                response = restTemplate.exchange(
                        ZOOM_TOKEN_URL,
                        HttpMethod.POST,
                        request,
                        responseType
                );
            } catch (HttpClientErrorException e) {
                // Extract error details from the response body
                String errorBody = e.getResponseBodyAsString();
                log.error("Zoom API returned error {}: {}", e.getStatusCode(), errorBody);
                
                String error = "";
                String reason = "";
                
                // Try to parse the error response
                if (errorBody != null && !errorBody.trim().isEmpty()) {
                    try {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> errorMap = objectMapper.readValue(errorBody, Map.class);
                        error = errorMap.containsKey("error") ? String.valueOf(errorMap.get("error")) : "";
                        reason = errorMap.containsKey("reason") ? String.valueOf(errorMap.get("reason")) : "";
                    } catch (Exception parseException) {
                        log.debug("Could not parse error response as JSON, treating as plain text: {}", errorBody);
                        // If parsing fails, check if the error message contains "invalid_client"
                        if (errorBody.contains("invalid_client")) {
                            error = "invalid_client";
                            reason = errorBody;
                        }
                    }
                }
                
                // Check for invalid_client error
                if ("invalid_client".equals(error) || errorBody != null && errorBody.contains("invalid_client")) {
                    throw new RuntimeException(
                        "Invalid Zoom API credentials. Please verify:\n" +
                        "1. Your Client ID (zoom.api.key) is correct: " + 
                        (zoomApiKey != null && zoomApiKey.length() > 10 ? zoomApiKey.substring(0, 10) + "..." : zoomApiKey) + "\n" +
                        "2. Your Client Secret (zoom.api.secret) is correct (check for latest value)\n" +
                        "3. Your Account ID (zoom.account.id) is correct: " + zoomAccountId + "\n" +
                        "4. Your app is ACTIVATED in Zoom Marketplace\n" +
                        "   → Go to https://marketplace.zoom.us/\n" +
                        "   → Click 'My Apps' → Select 'Student Collaboration Hub'\n" +
                        "   → Go to 'Activation' tab → Click 'Activate' button if it shows 'Inactive'\n" +
                        "5. You have the required scopes: meeting:write, meeting:read\n" +
                        "   → Go to 'Scopes' tab and verify they are added\n" +
                        "6. Make sure there are no extra spaces in your credentials\n" +
                        "7. RESTART your Spring Boot application after updating credentials\n" +
                        "\nZoom Error: " + (error.isEmpty() ? "invalid_client" : error) + 
                        (reason.isEmpty() ? "" : " - " + reason)
                    );
                }
                
                throw new RuntimeException(
                    "Failed to get Zoom access token. Status: " + e.getStatusCode() + 
                    ", Response: " + errorBody, e
                );
            } catch (RestClientException e) {
                log.error("RestClientException when calling Zoom API: {}", e.getMessage());
                throw new RuntimeException(
                    "Failed to connect to Zoom API. Please check your internet connection and Zoom API status.", e
                );
            }

            // If we get here, the request was successful
            Map<String, Object> responseBody = response.getBody();
            if (responseBody == null || !responseBody.containsKey("access_token")) {
                log.error("Zoom token response missing access_token: {}", responseBody);
                throw new RuntimeException("Invalid response from Zoom API: " + responseBody);
            }
            
            String accessToken = String.valueOf(responseBody.get("access_token"));
            log.debug("Successfully obtained Zoom access token");
            return accessToken;
        } catch (RestClientException e) {
            log.error("HTTP error getting Zoom access token", e);
            String errorMsg = e.getMessage();
            if (errorMsg != null && errorMsg.contains("invalid_client")) {
                throw new RuntimeException(
                    "Invalid Zoom API credentials. Please check your application.properties file:\n" +
                    "- zoom.api.key (should be your Client ID)\n" +
                    "- zoom.api.secret (should be your Client Secret)\n" +
                    "- zoom.account.id (should be your Account ID)\n" +
                    "Make sure these values are correct and your app is activated in Zoom Marketplace."
                );
            }
            throw new RuntimeException("Failed to get Zoom access token: " + errorMsg, e);
        } catch (Exception e) {
            log.error("Error getting Zoom access token", e);
            throw new RuntimeException("Failed to get Zoom access token: " + e.getMessage(), e);
        }
    }

    @Override
    public MeetingResponse createMeeting(CreateMeetingRequest request, String hostEmail) {
        try {
            // Validate credentials are set
            if (zoomApiKey == null || zoomApiKey.isEmpty() || 
                zoomApiSecret == null || zoomApiSecret.isEmpty() ||
                zoomAccountId == null || zoomAccountId.isEmpty()) {
                throw new RuntimeException("Zoom API credentials are not configured. Please check application.properties");
            }

            String accessToken = getAccessToken();
            
            // For Server-to-Server OAuth, use "me" to refer to the account owner
            // This is the recommended approach as it doesn't require the user's email to exist in Zoom
            String url = ZOOM_API_BASE_URL + "/users/me/meetings";
            
            log.debug("Creating Zoom meeting for account owner (using 'me' identifier)");

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + accessToken);
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Build meeting request body
            Map<String, Object> meetingBody = new HashMap<>();
            meetingBody.put("topic", request.getTopic());
            if (request.getDescription() != null) {
                meetingBody.put("agenda", request.getDescription());
            }
            
            // Convert LocalDateTime to Zoom format (ISO 8601)
            ZonedDateTime zonedDateTime = request.getStartTime().atZone(ZoneId.of(request.getTimezone()));
            meetingBody.put("start_time", zonedDateTime.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
            
            meetingBody.put("duration", request.getDuration() != null ? request.getDuration() : 60);
            meetingBody.put("timezone", request.getTimezone());
            meetingBody.put("type", 2); // Scheduled meeting
            meetingBody.put("settings", Map.of(
                    "host_video", true,
                    "participant_video", true,
                    "join_before_host", request.getEnableJoinBeforeHost() != null ? request.getEnableJoinBeforeHost() : false,
                    "waiting_room", request.getEnableWaitingRoom() != null ? request.getEnableWaitingRoom() : true,
                    "meeting_authentication", false
            ));

            if (request.getRequirePassword() != null && request.getRequirePassword()) {
                meetingBody.put("password", request.getPassword() != null ? request.getPassword() : generatePassword());
            }

            HttpEntity<Map<String, Object>> httpEntity = new HttpEntity<>(meetingBody, headers);
            
            // Use ParameterizedTypeReference to properly deserialize JSON response as Map
            ParameterizedTypeReference<Map<String, Object>> responseType = 
                new ParameterizedTypeReference<Map<String, Object>>() {};
            
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    httpEntity,
                    responseType
            );

            if (!response.getStatusCode().is2xxSuccessful()) {
                Map<String, Object> errorBody = response.getBody();
                log.error("Zoom meeting creation failed with status: {}, body: {}", 
                    response.getStatusCode(), errorBody);
                
                // Extract error message if available
                String errorMessage = "Failed to create Zoom meeting";
                if (errorBody != null) {
                    if (errorBody.containsKey("message")) {
                        errorMessage += ": " + errorBody.get("message");
                    } else if (errorBody.containsKey("error")) {
                        errorMessage += ": " + errorBody.get("error");
                    }
                }
                throw new RuntimeException(errorMessage);
            }

            Map<String, Object> responseBody = response.getBody();
            if (responseBody == null || !responseBody.containsKey("id") || !responseBody.containsKey("join_url")) {
                log.error("Invalid Zoom meeting response: {}", responseBody);
                throw new RuntimeException("Invalid response from Zoom API: " + responseBody);
            }

            // Find the creator user
            User creator = userRepository.findByEmail(hostEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + hostEmail));

            // Save meeting to database
            Meeting meeting = new Meeting();
            meeting.setTopic(responseBody.containsKey("topic") ? 
                String.valueOf(responseBody.get("topic")) : request.getTopic());
            meeting.setDescription(responseBody.containsKey("agenda") ? 
                String.valueOf(responseBody.get("agenda")) : null);
            meeting.setZoomMeetingId(String.valueOf(responseBody.get("id")));
            meeting.setJoinUrl(String.valueOf(responseBody.get("join_url")));
            meeting.setStartUrl(responseBody.containsKey("start_url") ? 
                String.valueOf(responseBody.get("start_url")) : null);
            meeting.setPassword(responseBody.containsKey("password") ? 
                String.valueOf(responseBody.get("password")) : null);
            meeting.setCreator(creator);
            meeting.setStartTime(request.getStartTime());
            meeting.setDuration(request.getDuration() != null ? request.getDuration() : 60);
            meeting.setTimezone(request.getTimezone());

            // Set group if provided
            if (request.getGroupId() != null) {
                Group group = groupRepository.findById(request.getGroupId())
                    .orElseThrow(() -> new RuntimeException("Group not found with ID: " + request.getGroupId()));
                meeting.setGroup(group);
                log.info("Associated meeting with group: {} (ID: {})", group.getName(), group.getId());
            }

            // Initialize allowedTeachers set (even if empty)
            java.util.Set<User> allowedTeachers = new java.util.HashSet<>();
            
            // Add allowed teachers if specified
            if (request.getAllowedTeacherIds() != null && !request.getAllowedTeacherIds().isEmpty()) {
                log.info("Processing {} teacher IDs for meeting sharing", request.getAllowedTeacherIds().size());
                for (String teacherIdentifier : request.getAllowedTeacherIds()) {
                    // Try to find by ID first, then by email
                    User teacher = null;
                    try {
                        Long teacherId = Long.parseLong(teacherIdentifier);
                        teacher = userRepository.findById(teacherId).orElse(null);
                        log.debug("Looking up teacher by ID: {}", teacherId);
                    } catch (NumberFormatException e) {
                        // Not a number, try email
                        teacher = userRepository.findByEmail(teacherIdentifier).orElse(null);
                        log.debug("Looking up teacher by email: {}", teacherIdentifier);
                    }
                    
                    if (teacher != null) {
                        // Verify the user is a teacher or admin
                        Role.RoleType roleType = teacher.getRole().getName();
                        if (roleType == Role.RoleType.ROLE_TEACHER || 
                            roleType == Role.RoleType.ROLE_ADMIN) {
                            allowedTeachers.add(teacher);
                            log.info("Added teacher {} (ID: {}, Email: {}) to allowed list for meeting", 
                                teacher.getEmail(), teacher.getId(), teacher.getEmail());
                        } else {
                            log.warn("User {} is not a teacher/admin (role: {}), skipping", 
                                teacherIdentifier, roleType);
                        }
                    } else {
                        log.warn("Teacher not found: {}", teacherIdentifier);
                    }
                }
            } else {
                log.info("No allowed teachers specified for this meeting");
            }
            
            // Always set the allowedTeachers (even if empty) to ensure proper initialization
            meeting.setAllowedTeachers(allowedTeachers);
            log.info("Set {} allowed teachers for meeting before save", allowedTeachers.size());

            // Save meeting to database
            meeting = meetingRepository.save(meeting);
            
            // Verify the saved meeting has the allowed teachers
            int savedCount = meeting.getAllowedTeachers() != null ? meeting.getAllowedTeachers().size() : 0;
            log.info("Zoom meeting created and saved to database: {} (ID: {}) with {} allowed teachers", 
                meeting.getZoomMeetingId(), meeting.getId(), savedCount);
            
            // Log the actual teacher emails for verification
            if (savedCount > 0) {
                List<String> teacherEmails = meeting.getAllowedTeachers().stream()
                    .map(User::getEmail)
                    .collect(Collectors.toList());
                log.info("Allowed teachers for meeting {}: {}", meeting.getId(), teacherEmails);
            }

            return convertToResponse(meeting);

        } catch (Exception e) {
            log.error("Error creating Zoom meeting", e);
            throw new RuntimeException("Failed to create Zoom meeting: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public MeetingResponse getMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
            .orElseThrow(() -> new RuntimeException("Meeting not found with ID: " + meetingId));
        return convertToResponse(meeting);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeetingResponse> getUserMeetings(String userEmail) {
        try {
            // Find the user
            User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

            // Fetch meetings from database: meetings where user is creator OR in allowed teachers list
            List<Meeting> meetings = meetingRepository.findAccessibleMeetingsByUser(user);

            log.info("Fetched {} accessible meetings from database for user: {} (created or shared)", 
                meetings.size(), userEmail);
            
            // Convert to response DTOs
            return meetings.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        } catch (Exception e) {
            log.error("Error fetching meetings from database", e);
            throw new RuntimeException("Failed to fetch meetings: " + e.getMessage(), e);
        }
    }
    
    /**
     * Convert Meeting entity to MeetingResponse DTO
     */
    private MeetingResponse convertToResponse(Meeting meeting) {
        MeetingResponse response = new MeetingResponse();
        response.setId(meeting.getId());
        response.setTopic(meeting.getTopic());
        response.setDescription(meeting.getDescription());
        response.setStartTime(meeting.getStartTime());
        response.setDuration(meeting.getDuration());
        response.setMeetingId(meeting.getZoomMeetingId());
        response.setJoinUrl(meeting.getJoinUrl());
        response.setStartUrl(meeting.getStartUrl());
        response.setPassword(meeting.getPassword());
        response.setHostEmail(meeting.getCreator().getEmail());
        response.setCreatedAt(meeting.getCreatedAt());
        
        // Set group information if available
        if (meeting.getGroup() != null) {
            response.setGroupId(meeting.getGroup().getId());
            response.setGroupName(meeting.getGroup().getName());
        }
        
        // Convert allowed teachers to email list
        if (meeting.getAllowedTeachers() != null && !meeting.getAllowedTeachers().isEmpty()) {
            response.setAllowedTeacherEmails(
                meeting.getAllowedTeachers().stream()
                    .map(User::getEmail)
                    .collect(Collectors.toList())
            );
        } else {
            response.setAllowedTeacherEmails(new java.util.ArrayList<>());
        }
        
        return response;
    }

    @Override
    @Transactional
    public MeetingResponse updateMeeting(Long meetingId, CreateMeetingRequest request, String userEmail) {
        try {
            // Find the meeting
            Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found with ID: " + meetingId));

            // Find the user
            User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

            // Security check: Only the creator can update the meeting
            if (!meeting.getCreator().getId().equals(user.getId())) {
                throw new RuntimeException("Access denied: Only the meeting creator can update the meeting");
            }

            log.info("Updating meeting {} by user {}", meetingId, userEmail);

            // Update meeting fields
            if (request.getTopic() != null) {
                meeting.setTopic(request.getTopic());
            }
            if (request.getDescription() != null) {
                meeting.setDescription(request.getDescription());
            }
            if (request.getStartTime() != null) {
                meeting.setStartTime(request.getStartTime());
            }
            if (request.getDuration() != null) {
                meeting.setDuration(request.getDuration());
            }
            if (request.getTimezone() != null) {
                meeting.setTimezone(request.getTimezone());
            }
            if (request.getPassword() != null) {
                meeting.setPassword(request.getPassword());
            }

            // Update allowed teachers if provided
            if (request.getAllowedTeacherIds() != null) {
                java.util.Set<User> allowedTeachers = new java.util.HashSet<>();
                
                if (!request.getAllowedTeacherIds().isEmpty()) {
                    log.info("Processing {} teacher IDs for meeting update", request.getAllowedTeacherIds().size());
                    for (String teacherIdentifier : request.getAllowedTeacherIds()) {
                        // Try to find by ID first, then by email
                        User teacher = null;
                        try {
                            Long teacherId = Long.parseLong(teacherIdentifier);
                            teacher = userRepository.findById(teacherId).orElse(null);
                            log.debug("Looking up teacher by ID: {}", teacherId);
                        } catch (NumberFormatException e) {
                            // Not a number, try email
                            teacher = userRepository.findByEmail(teacherIdentifier).orElse(null);
                            log.debug("Looking up teacher by email: {}", teacherIdentifier);
                        }
                        
                        if (teacher != null) {
                            // Verify the user is a teacher or admin
                            Role.RoleType roleType = teacher.getRole().getName();
                            if (roleType == Role.RoleType.ROLE_TEACHER || 
                                roleType == Role.RoleType.ROLE_ADMIN) {
                                allowedTeachers.add(teacher);
                                log.info("Added teacher {} (ID: {}, Email: {}) to allowed list for meeting", 
                                    teacher.getEmail(), teacher.getId(), teacher.getEmail());
                            } else {
                                log.warn("User {} is not a teacher/admin (role: {}), skipping", 
                                    teacherIdentifier, roleType);
                            }
                        } else {
                            log.warn("Teacher not found: {}", teacherIdentifier);
                        }
                    }
                }
                
                // Set the allowed teachers (even if empty, this clears the previous list)
                meeting.setAllowedTeachers(allowedTeachers);
                log.info("Updated allowed teachers for meeting: {} teachers", allowedTeachers.size());
            }

            // Save updated meeting
            meeting = meetingRepository.save(meeting);
            log.info("Meeting {} updated successfully", meetingId);

            return convertToResponse(meeting);

        } catch (Exception e) {
            log.error("Error updating meeting", e);
            throw new RuntimeException("Failed to update meeting: " + e.getMessage(), e);
        }
    }

    @Override
    public void deleteMeeting(Long meetingId) {
        // Implementation for deleting a meeting
        throw new UnsupportedOperationException("Not implemented yet");
    }

    private String generatePassword() {
        return String.valueOf(100000 + new Random().nextInt(900000)); // 6-digit password
    }
}
