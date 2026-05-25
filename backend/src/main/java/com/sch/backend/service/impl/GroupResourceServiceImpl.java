package com.sch.backend.service.impl;

import com.sch.backend.dto.GroupResourceDTO;
import com.sch.backend.dto.GroupResourceRequest;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.GroupResource;
import com.sch.backend.entity.User;
import com.sch.backend.exception.BadRequestException;
import com.sch.backend.exception.EntityNotFoundException;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.GroupResourceRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.GroupResourceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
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

/**
 * Service implementation for GroupResource management
 */
@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class GroupResourceServiceImpl implements GroupResourceService {

    private final GroupResourceRepository resourceRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;

    @Value("${resource.upload-dir:uploads/resources}")
    private String uploadDir;

    @Override
    public GroupResourceDTO createResource(GroupResourceRequest request, Long userId) {
        // Validate user exists and is a teacher
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        // Validate group exists
        Group group = groupRepository.findByIdAndIsActiveTrue(request.getGroupId())
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        // Create resource
        GroupResource resource = new GroupResource();
        resource.setTitle(request.getTitle());
        resource.setDescription(request.getDescription());
        resource.setFileUrl(request.getFileUrl());
        resource.setFileType(request.getFileType());
        resource.setGroup(group);
        resource.setUploadedBy(user);
        resource.setIsActive(true);

        GroupResource saved = resourceRepository.save(resource);
        return convertToDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GroupResourceDTO> getGroupResources(Long groupId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        return resourceRepository.findByGroupAndIsActiveTrue(group)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public GroupResourceDTO getResourceById(Long resourceId) {
        GroupResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new EntityNotFoundException("Resource not found"));

        if (!resource.getIsActive()) {
            throw new EntityNotFoundException("Resource not found");
        }

        return convertToDTO(resource);
    }

    @Override
    public GroupResourceDTO updateResource(Long resourceId, GroupResourceRequest request) {
        GroupResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new EntityNotFoundException("Resource not found"));

        resource.setTitle(request.getTitle());
        resource.setDescription(request.getDescription());
        resource.setFileUrl(request.getFileUrl());
        resource.setFileType(request.getFileType());

        GroupResource updated = resourceRepository.save(resource);
        return convertToDTO(updated);
    }

    @Override
    public void deleteResource(Long resourceId) {
        GroupResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new EntityNotFoundException("Resource not found"));

        resource.setIsActive(false);
        resourceRepository.save(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GroupResourceDTO> getUserResources(Long userId) {
        // Verify user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return resourceRepository.findByUploadedByIdAndIsActiveTrue(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canUserAccessResource(Long userId, Long resourceId) {
        GroupResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new EntityNotFoundException("Resource not found"));

        if (!resource.getIsActive()) {
            return false;
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        // Admins can access all resources
        if (user.getRole() != null && user.getRole().getName() == com.sch.backend.entity.Role.RoleType.ROLE_ADMIN) {
            return true;
        }

        Group group = resource.getGroup();

        return groupRepository.isStudentInGroup(group.getId(), userId) ||
               resource.getUploadedBy().getId().equals(userId) ||
               group.getTeacher().getId().equals(userId);
    }

    @Override
    public GroupResourceDTO uploadResourceFile(GroupResourceRequest request, MultipartFile file, Long userId) {
        // Validate file
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is required");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new BadRequestException("Only PDF files are allowed");
        }

        if (file.getSize() > 52428800) { // 50MB limit
            throw new BadRequestException("File size exceeds 50MB limit");
        }

        // Validate user and group
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        Group group = groupRepository.findByIdAndIsActiveTrue(request.getGroupId())
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        // Check if user is the group teacher
        if (!group.getTeacher().getId().equals(userId)) {
            throw new BadRequestException("Only the group teacher can upload resources");
        }

        // Create upload directory
        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            log.error("Failed to create upload directory", e);
            throw new BadRequestException("Failed to create upload directory");
        }

        // Generate unique filename
        String storedFileName = UUID.randomUUID() + ".pdf";
        Path targetPath = root.resolve(storedFileName);

        // Save file
        try {
            file.transferTo(targetPath.toFile());
            log.info("File uploaded successfully: {}", storedFileName);
        } catch (IOException e) {
            log.error("Failed to save file", e);
            throw new BadRequestException("Failed to save file");
        }

        // Create resource entity
        GroupResource resource = new GroupResource();
        resource.setTitle(request.getTitle());
        resource.setDescription(request.getDescription());
        resource.setFileUrl("uploads/resources/" + storedFileName);
        resource.setFileType("pdf");
        resource.setGroup(group);
        resource.setUploadedBy(user);
        resource.setIsActive(true);

        GroupResource saved = resourceRepository.save(resource);
        log.info("Resource saved: id={}, title={}, group={}", saved.getId(), saved.getTitle(), group.getName());
        return convertToDTO(saved);
    }

    private GroupResourceDTO convertToDTO(GroupResource resource) {
        return new GroupResourceDTO(
                resource.getId(),
                resource.getTitle(),
                resource.getDescription(),
                resource.getFileUrl(),
                resource.getFileType(),
                resource.getGroup().getId(),
                resource.getGroup().getName(),
                resource.getUploadedBy().getId(),
                resource.getUploadedBy().getFirstName() + " " + resource.getUploadedBy().getLastName(),
                resource.getIsActive(),
                resource.getCreatedAt(),
                resource.getUpdatedAt()
        );
    }
}
