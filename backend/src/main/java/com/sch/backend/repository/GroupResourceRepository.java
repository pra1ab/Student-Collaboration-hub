package com.sch.backend.repository;

import com.sch.backend.entity.Group;
import com.sch.backend.entity.GroupResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for GroupResource entity
 */
@Repository
public interface GroupResourceRepository extends JpaRepository<GroupResource, Long> {

    // Find all active resources for a group
    List<GroupResource> findByGroupAndIsActiveTrue(Group group);

    // Find all resources uploaded by a user
    List<GroupResource> findByUploadedByIdAndIsActiveTrue(Long userId);

    // Find all resources in a group (all statuses)
    List<GroupResource> findByGroup(Group group);
}
