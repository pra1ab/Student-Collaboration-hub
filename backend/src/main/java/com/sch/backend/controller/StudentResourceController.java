package com.sch.backend.controller;

import com.sch.backend.dto.GroupDTO;
import com.sch.backend.dto.GroupResourceDTO;
import com.sch.backend.security.jwt.JwtUtils;
import com.sch.backend.service.GroupResourceService;
import com.sch.backend.service.GroupService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

/**
 * Student Controller for Resource Access
 * Endpoints require ROLE_STUDENT or ROLE_ADMIN
 */
@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STUDENT', 'TEACHER', 'ADMIN')")
@Slf4j
public class StudentResourceController {

    private final GroupResourceService resourceService;
    private final GroupService groupService;
    private final JwtUtils jwtUtils;

    /**
     * Get all groups the student is enrolled in
     */
    @GetMapping("/groups")
    public ResponseEntity<List<GroupDTO>> getStudentGroups(HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        List<GroupDTO> groups = groupService.getStudentGroups(userId);
        return ResponseEntity.ok(groups);
    }

    /**
     * Get all resources in a specific group
     */
    @GetMapping("/groups/{groupId}/resources")
    public ResponseEntity<List<GroupResourceDTO>> getGroupResources(@PathVariable Long groupId) {
        List<GroupResourceDTO> resources = resourceService.getGroupResources(groupId);
        return ResponseEntity.ok(resources);
    }

    /**
     * Get a specific resource details
     */
    @GetMapping("/resources/{resourceId}")
    public ResponseEntity<GroupResourceDTO> getResource(
            @PathVariable Long resourceId,
            HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);

        // Check if user can access resource
        if (!resourceService.canUserAccessResource(userId, resourceId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        GroupResourceDTO resource = resourceService.getResourceById(resourceId);
        return ResponseEntity.ok(resource);
    }

    /**
     * Download a resource file
     */
    @GetMapping("/resources/{resourceId}/download")
    public ResponseEntity<Resource> downloadResource(
            @PathVariable Long resourceId,
            HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);

        // Check if user can access resource
        if (!resourceService.canUserAccessResource(userId, resourceId)) {
            log.warn("User {} attempted to download resource {} without permission", userId, resourceId);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        GroupResourceDTO resource = resourceService.getResourceById(resourceId);
        
        if (resource.getFileUrl() == null || resource.getFileUrl().isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            // Remove 'uploads/' prefix if it exists to get the file path
            String filePath = resource.getFileUrl();
            Path file = Paths.get(filePath).toAbsolutePath().normalize();
            
            // Security check: ensure the file is within the uploads directory
            Path uploadsDir = Paths.get("uploads").toAbsolutePath().normalize();
            if (!file.startsWith(uploadsDir)) {
                log.error("Attempted access to file outside uploads directory: {}", file);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            if (!Files.exists(file)) {
                log.warn("Requested file not found: {}", file);
                return ResponseEntity.notFound().build();
            }

            Resource fileResource = new FileSystemResource(file);
            String filename = resource.getTitle() + ".pdf";
            
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .body(fileResource);
        } catch (Exception e) {
            log.error("Error downloading resource {}", resourceId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
