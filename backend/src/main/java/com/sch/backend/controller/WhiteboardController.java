package com.sch.backend.controller;

import com.sch.backend.dto.whiteboard.WhiteboardContentRequest;
import com.sch.backend.dto.whiteboard.WhiteboardResponse;
import com.sch.backend.security.CustomUserDetails;
import com.sch.backend.service.WhiteboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/whiteboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class WhiteboardController {

    private final WhiteboardService whiteboardService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<WhiteboardResponse> getWhiteboard(@RequestParam Long groupId) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        WhiteboardResponse response = whiteboardService.getOrCreate(groupId, userDetails.getEmail());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/content")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateContent(
            @RequestParam Long groupId,
            @RequestBody WhiteboardContentRequest body) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        whiteboardService.updateContent(groupId, body.getContent(), userDetails.getEmail());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/permission")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<Void> setAllowStudentEdit(
            @RequestParam Long groupId,
            @RequestParam boolean allowStudentEdit) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        whiteboardService.setAllowStudentEdit(groupId, allowStudentEdit, userDetails.getEmail());
        return ResponseEntity.ok().build();
    }
}
