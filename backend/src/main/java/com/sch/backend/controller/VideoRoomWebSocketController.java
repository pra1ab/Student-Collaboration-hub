package com.sch.backend.controller;

import com.sch.backend.dto.room.RoomSignalMessage;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.security.StompPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.Instant;

// Removed the "tend" typo that was right here
@Controller
@RequiredArgsConstructor
@Slf4j
public class VideoRoomWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final UserRepository userRepository;

    @MessageMapping("/room/{groupId}/signal")
    public void handleSignal(
            @DestinationVariable Long groupId,
            @Payload RoomSignalMessage message,
            Principal principal) {

        if (!(principal instanceof StompPrincipal sp) || sp.userId() == null) {
            log.warn("Video room signal rejected: not authenticated");
            return;
        }

        message.setFromUserId(sp.userId());
        message.setGroupId(groupId);
        message.setTimestamp(Instant.now().toString());

        userRepository.findById(sp.userId()).ifPresentOrElse(
                user -> {
                    String display = (user.getFirstName() + " " + user.getLastName()).trim();
                    message.setFromUserName(display.isEmpty() ? sp.name() : display);
                },
                () -> message.setFromUserName(sp.name())
        );

        messagingTemplate.convertAndSend("/topic/room/" + groupId, message);
        log.debug("Room signal: type={}, from={}, group={}", message.getType(), sp.userId(), groupId);
    }
}
