package com.sch.backend.controller;

import com.sch.backend.dto.whiteboard.WhiteboardMessage;
import java.security.Principal;

import com.sch.backend.security.StompPrincipal;
import com.sch.backend.service.WhiteboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class WhiteboardWebSocketController {

    private final WhiteboardService whiteboardService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/whiteboard/{groupId}/update")
    public void handleUpdate(
            @DestinationVariable Long groupId,
            @Payload WhiteboardMessage message,
            Principal principal) {
        StompPrincipal stompPrincipal = (principal instanceof StompPrincipal) ? (StompPrincipal) principal : null;
        if (principal == null || stompPrincipal == null || stompPrincipal.email() == null) {
            log.warn("Whiteboard update rejected: not authenticated");
            return;
        }
        String userEmail = stompPrincipal.email();

        try {
            if ("content".equals(message.getType()) && message.getContent() != null) {
                if (!whiteboardService.canUserEdit(groupId, userEmail)) {
                    log.warn("Whiteboard update rejected: no edit permission for user {}", userEmail);
                    return;
                }
                whiteboardService.updateContent(groupId, message.getContent(), userEmail);
                messagingTemplate.convertAndSend("/topic/whiteboard/" + groupId, message);
            } else if ("clear".equals(message.getType())) {
                if (!whiteboardService.canUserEdit(groupId, userEmail)) return;
                whiteboardService.updateContent(groupId, "[]", userEmail);
                WhiteboardMessage clearMsg = new WhiteboardMessage();
                clearMsg.setType("content");
                clearMsg.setContent("[]");
                messagingTemplate.convertAndSend("/topic/whiteboard/" + groupId, clearMsg);
            } else if ("permission".equals(message.getType()) && message.getAllowStudentEdit() != null) {
                whiteboardService.setAllowStudentEdit(groupId, message.getAllowStudentEdit(), userEmail);
                messagingTemplate.convertAndSend("/topic/whiteboard/" + groupId, message);
            }
        } catch (Exception e) {
            log.warn("Whiteboard update failed: {}", e.getMessage());
        }
    }
}
