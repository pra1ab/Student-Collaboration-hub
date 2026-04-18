package com.sch.backend.controller;

import com.sch.backend.dto.resource.ClassCategoryResponse;
import com.sch.backend.dto.resource.ResourceFileResult;
import com.sch.backend.dto.resource.ResourceResponse;
import com.sch.backend.dto.resource.StudentSummaryResponse;
import com.sch.backend.security.CustomUserDetails;
import com.sch.backend.service.ResourceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", maxAge = 3600)
public class ResourceController {

    private final ResourceService resourceService;

    private boolean isTeacher() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails)) {
            return false;
        }
        CustomUserDetails details = (CustomUserDetails) auth.getPrincipal();
        return details.getAuthorities().stream()
                .anyMatch(a -> "ROLE_TEACHER".equals(a.getAuthority()) || "ROLE_ADMIN".equals(a.getAuthority()));
    }

    @GetMapping("/class-categories")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ClassCategoryResponse>> getClassCategories() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(resourceService.getAllClassCategories(userDetails.getEmail()));
    }

    @PostMapping("/class-categories")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ClassCategoryResponse> createClassCategory(
            @RequestParam("name") String name,
            @RequestParam(value = "description", required = false) String description) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        ClassCategoryResponse created = resourceService.createClassCategory(name, description, userDetails.getEmail());
        return ResponseEntity.status(201).body(created);
    }

    @GetMapping("/class-categories/{classCategoryId}/students")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<StudentSummaryResponse>> getStudentsInClassCategory(@PathVariable Long classCategoryId) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(resourceService.getStudentsInClassCategory(classCategoryId, userDetails.getEmail()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ResourceResponse> uploadResource(
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("classCategoryId") Long classCategoryId,
            @RequestParam("file") MultipartFile file) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        ResourceResponse response = resourceService.uploadResource(title, description, classCategoryId, file, userDetails.getEmail());
        return ResponseEntity.status(201).body(response);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ResourceResponse>> getMyResources() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<ResourceResponse> list = resourceService.getResourcesForCurrentUser(userDetails.getEmail(), isTeacher());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ResourceResponse> getResource(@PathVariable Long id) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        ResourceResponse response = resourceService.getResourceById(id, userDetails.getEmail(), isTeacher());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/file")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Resource> getResourceFile(@PathVariable Long id) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        ResourceFileResult result = resourceService.getResourceFile(id, userDetails.getEmail(), isTeacher());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + result.getFileName() + "\"")
                .body(result.getResource());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        resourceService.deleteResource(id, userDetails.getEmail());
        return ResponseEntity.noContent().build();
    }
}
