package com.sch.backend.service;

import com.sch.backend.dto.meeting.CreateMeetingRequest;
import com.sch.backend.dto.meeting.MeetingResponse;

import java.util.List;

/**
 * Zoom Service Interface
 * Handles Zoom meeting creation and management
 */
public interface ZoomService {

    /**
     * Create a new Zoom meeting
     */
    MeetingResponse createMeeting(CreateMeetingRequest request, String hostEmail);

    /**
     * Get meeting by ID
     */
    MeetingResponse getMeeting(Long meetingId);

    /**
     * Get all meetings for a user
     */
    List<MeetingResponse> getUserMeetings(String userEmail);

    /**
     * Update an existing meeting
     */
    MeetingResponse updateMeeting(Long meetingId, CreateMeetingRequest request, String userEmail);

    /**
     * Delete a meeting
     */
    void deleteMeeting(Long meetingId);
}
