package com.sch.backend.dto.room;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class RoomSignalMessage {
    /** user-joined | user-left | offer | answer | ice-candidate | chat */
    private String type;
    /** Set by server from the authenticated principal — cannot be spoofed */
    private Long fromUserId;
    private String fromUserName;
    /** null for broadcast messages (join/leave/chat), set for directed signals */
    private Long toUserId;
    private Long groupId;
    /** SDP string (offer/answer) or JSON-serialised RTCIceCandidate */
    private String payload;
    /** Chat message text */
    private String message;
    /** ISO-8601 timestamp set by server */
    private String timestamp;
}
