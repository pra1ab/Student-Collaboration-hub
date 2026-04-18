package com.sch.backend.service.impl;

import com.sch.backend.dto.resource.ClassCategoryResponse;
import com.sch.backend.dto.resource.ResourceFileResult;
import com.sch.backend.dto.resource.ResourceResponse;
import com.sch.backend.dto.resource.StudentSummaryResponse;
import com.sch.backend.entity.ClassCategory;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.repository.ClassCategoryRepository;
import com.sch.backend.repository.ResourceRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.ResourceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResourceServiceImpl implements ResourceService {

    private final ResourceRepository resourceRepository;
    private final ClassCategoryRepository classCategoryRepository;
    private final UserRepository userRepository;

    @Value("${resource.upload-dir:uploads/resources}")
    private String uploadDir;

    @Override
    @Transactional(readOnly = true)
    public List<ClassCategoryResponse> getAllClassCategories(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        List<ClassCategory> list;
        if (isAdmin(user)) {
            list = classCategoryRepository.findAll();
        } else if (user.getRole() != null && user.getRole().getName() == Role.RoleType.ROLE_TEACHER) {
            list = classCategoryRepository.findByCreatedById(user.getId());
        } else {
            list = user.getClassCategories() != null ? user.getClassCategories() : List.of();
        }
        return list.stream().map(this::toClassCategoryResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentSummaryResponse> getStudentsInClassCategory(Long classCategoryId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        ClassCategory classCategory = classCategoryRepository.findById(classCategoryId)
                .orElseThrow(() -> new IllegalArgumentException("Class category not found"));
        if (!canAccessClassCategory(classCategory, user)) {
            throw new IllegalArgumentException("Access denied: you can only view students in your own classes");
        }
        return userRepository.findByClassCategoryId(classCategoryId).stream()
                .map(u -> new StudentSummaryResponse(u.getId(), u.getUsername(), u.getEmail(), u.getFirstName(), u.getLastName()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ClassCategoryResponse createClassCategory(String name, String description, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        ClassCategory c = new ClassCategory();
        c.setName(name != null ? name.trim() : "Unnamed");
        c.setDescription(description != null ? description.trim() : null);
        c.setCreatedBy(creator);
        c = classCategoryRepository.save(c);
        return toClassCategoryResponse(c);
    }

    @Override
    @Transactional
    public ResourceResponse uploadResource(String title, String description, Long classCategoryId, MultipartFile file, String uploaderEmail) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is required");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new IllegalArgumentException("Only PDF files are allowed");
        }

        User uploader = userRepository.findByEmail(uploaderEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        ClassCategory classCategory = classCategoryRepository.findById(classCategoryId)
                .orElseThrow(() -> new IllegalArgumentException("Class category not found"));
        if (!canAccessClassCategory(classCategory, uploader)) {
            throw new IllegalArgumentException("Access denied: you can only upload resources to your own classes");
        }

        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            originalFilename = "document.pdf";
        }
        String ext = originalFilename.contains(".") ? originalFilename.substring(originalFilename.lastIndexOf('.')) : ".pdf";
        String storedFileName = UUID.randomUUID() + ext;
        Path targetPath = root.resolve(storedFileName);
        try {
            file.transferTo(targetPath.toFile());
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file", e);
        }
        String relativePath = "resources/" + storedFileName;

        com.sch.backend.entity.Resource resource = new com.sch.backend.entity.Resource();
        resource.setTitle(title != null ? title.trim() : "Untitled");
        resource.setDescription(description != null ? description.trim() : null);
        resource.setFilePath(relativePath);
        resource.setFileName(originalFilename);
        resource.setContentType(contentType);
        resource.setFileSize(file.getSize());
        resource.setUploadedBy(uploader);
        resource.setClassCategory(classCategory);
        resource = resourceRepository.save(resource);
        log.info("Resource uploaded: id={}, title={}, classCategory={}", resource.getId(), resource.getTitle(), classCategory.getName());
        return toResourceResponse(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResourceResponse> getResourcesForCurrentUser(String userEmail, boolean isTeacher) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (isTeacher) {
            return resourceRepository.findByUploadedByIdOrderByCreatedAtDesc(user.getId()).stream()
                    .map(this::toResourceResponse)
                    .collect(Collectors.toList());
        }
        List<Long> classIds = user.getClassCategories().stream()
                .map(ClassCategory::getId)
                .collect(Collectors.toList());
        if (classIds.isEmpty()) {
            return List.of();
        }
        return resourceRepository.findByClassCategoryIdInOrderByCreatedAtDesc(classIds).stream()
                .map(this::toResourceResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ResourceResponse getResourceById(Long resourceId, String userEmail, boolean isTeacher) {
        com.sch.backend.entity.Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!canAccess(resource, user, isTeacher)) {
            throw new IllegalArgumentException("Access denied to this resource");
        }
        return toResourceResponse(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public ResourceFileResult getResourceFile(Long resourceId, String userEmail, boolean isTeacher) {
        com.sch.backend.entity.Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!canAccess(resource, user, isTeacher)) {
            throw new IllegalArgumentException("Access denied to this resource");
        }
        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
        Path filePath = root.resolve(resource.getFilePath().replace("resources/", ""));
        if (!Files.exists(filePath)) {
            throw new IllegalArgumentException("File not found on disk");
        }
        Resource file = new FileSystemResource(filePath.toFile());
        return new ResourceFileResult(file, resource.getFileName());
    }

    @Override
    @Transactional
    public void deleteResource(Long resourceId, String userEmail) {
        com.sch.backend.entity.Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!resource.getUploadedBy().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Only the uploader can delete this resource");
        }
        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
        Path filePath = root.resolve(resource.getFilePath().replace("resources/", ""));
        resourceRepository.delete(resource);
        try {
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
        } catch (IOException e) {
            log.warn("Could not delete file from disk: {}", filePath, e);
        }
    }

    private boolean canAccess(com.sch.backend.entity.Resource resource, User user, boolean isTeacher) {
        if (isTeacher && (resource.getUploadedBy().getId().equals(user.getId()) || isAdmin(user))) {
            return true;
        }
        if (!isTeacher) {
            return user.getClassCategories().stream()
                    .anyMatch(c -> c.getId().equals(resource.getClassCategory().getId()));
        }
        return false;
    }

    private boolean isAdmin(User user) {
        return user.getRole() != null && user.getRole().getName() == Role.RoleType.ROLE_ADMIN;
    }

    /** True if user is admin or is the owner (createdBy) of the class. */
    private boolean canAccessClassCategory(ClassCategory classCategory, User user) {
        if (isAdmin(user)) return true;
        return classCategory.getCreatedBy() != null
                && classCategory.getCreatedBy().getId().equals(user.getId());
    }

    private ResourceResponse toResourceResponse(com.sch.backend.entity.Resource r) {
        ResourceResponse resp = new ResourceResponse();
        resp.setId(r.getId());
        resp.setTitle(r.getTitle());
        resp.setDescription(r.getDescription());
        resp.setFileName(r.getFileName());
        resp.setContentType(r.getContentType());
        resp.setFileSize(r.getFileSize());
        resp.setClassCategoryId(r.getClassCategory().getId());
        resp.setClassCategoryName(r.getClassCategory().getName());
        resp.setUploadedById(r.getUploadedBy().getId());
        resp.setUploadedByUsername(r.getUploadedBy().getUsername());
        resp.setCreatedAt(r.getCreatedAt());
        return resp;
    }

    private ClassCategoryResponse toClassCategoryResponse(ClassCategory c) {
        return new ClassCategoryResponse(c.getId(), c.getName(), c.getDescription());
    }
}
