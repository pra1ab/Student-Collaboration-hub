package com.sch.backend.service;

import com.sch.backend.dto.GroupResourceDTO;
import com.sch.backend.dto.GroupResourceRequest;

import java.util.List;

/**
 * Service interface for GroupResource management
 */
public interface GroupResourceService {

    /**
     * Create a new resource in a group
     */
    GroupResourceDTO createResource(GroupResourceRequest request, Long userId);

    /**
     * Get all resources for a group
     */
    List<GroupResourceDTO> getGroupResources(Long groupId);

    /**
     * Get resource by ID
     */
    GroupResourceDTO getResourceById(Long resourceId);

    /**
     * Update a resource
     */
    GroupResourceDTO updateResource(Long resourceId, GroupResourceRequest request);

    /**
     * Delete a resource
     */
    void deleteResource(Long resourceId);

    /**
     * Get all resources uploaded by a user
     */
    List<GroupResourceDTO> getUserResources(Long userId);

    /**
     * Check if user can access resource
     */
    boolean canUserAccessResource(Long userId, Long resourceId);

    /**
     * Upload a resource file to a group (teachers only)
     */
    GroupResourceDTO uploadResourceFile(GroupResourceRequest request, org.springframework.web.multipart.MultipartFile file, Long userId);
}
