package com.sch.backend.controller;

import com.sch.backend.dto.GroupDTO;
import com.sch.backend.dto.GroupResourceDTO;
import com.sch.backend.dto.GroupResourceRequest;
import com.sch.backend.security.jwt.JwtUtils;
import com.sch.backend.service.GroupResourceService;
import com.sch.backend.service.GroupService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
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
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

/**
 * Teacher Controller for Resource Management
 * Endpoints require ROLE_TEACHER or ROLE_ADMIN
 */
@RestController
@RequestMapping("/api/teacher")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
@Slf4j
public class TeacherResourceController {

    private final GroupResourceService resourceService;
    private final GroupService groupService;
    private final JwtUtils jwtUtils;

    /**
     * Create a resource in a group
     */
    @PostMapping("/resources")
    public ResponseEntity<GroupResourceDTO> createResource(
            @Valid @RequestBody GroupResourceRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        GroupResourceDTO resource = resourceService.createResource(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(resource);
    }

    /**
     * Upload a PDF resource file to a group
     */
    @PostMapping(value = "/resources/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<GroupResourceDTO> uploadResource(
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("groupId") Long groupId,
            @RequestParam("file") MultipartFile file,
            HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        GroupResourceRequest request = new GroupResourceRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setGroupId(groupId);
        request.setFileType("pdf");
        
        GroupResourceDTO resource = resourceService.uploadResourceFile(request, file, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(resource);
    }

    /**
     * Get all groups (for resource assignment)
     */
    @GetMapping("/groups")
    public ResponseEntity<List<GroupDTO>> getTeacherGroups(HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        List<GroupDTO> groups = groupService.getTeacherGroups(userId);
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
     * Get all resources uploaded by current teacher
     */
    @GetMapping("/resources")
    public ResponseEntity<List<GroupResourceDTO>> getTeacherResources(HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        List<GroupResourceDTO> resources = resourceService.getUserResources(userId);
        return ResponseEntity.ok(resources);
    }

    /**
     * Update a resource
     */
    @PutMapping("/resources/{resourceId}")
    public ResponseEntity<GroupResourceDTO> updateResource(
            @PathVariable Long resourceId,
            @Valid @RequestBody GroupResourceRequest request,
            HttpServletRequest httpRequest) {
        GroupResourceDTO resource = resourceService.updateResource(resourceId, request);
        return ResponseEntity.ok(resource);
    }

    /**
     * Delete a resource
     */
    @DeleteMapping("/resources/{resourceId}")
    public ResponseEntity<Void> deleteResource(@PathVariable Long resourceId) {
        resourceService.deleteResource(resourceId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Download a resource file
     */
    @GetMapping("/resources/{resourceId}/download")
    public ResponseEntity<Resource> downloadResource(
            @PathVariable Long resourceId,
            HttpServletRequest httpRequest) {
        Long userId = jwtUtils.getUserIdFromRequest(httpRequest);
        
        GroupResourceDTO resource = resourceService.getResourceById(resourceId);
        
        // Check if the current teacher owns this resource
        if (!resource.getUploadedById().equals(userId)) {
            log.warn("User {} attempted to download resource {} without permission", userId, resourceId);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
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
