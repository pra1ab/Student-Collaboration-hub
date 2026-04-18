package com.sch.backend.service;

import com.sch.backend.dto.GroupDTO;
import com.sch.backend.dto.GroupRequest;
import com.sch.backend.entity.Group;

import java.util.List;

/**
 * Service interface for Group management
 */
public interface GroupService {

    /**
     * Create a new group
     */
    GroupDTO createGroup(GroupRequest request);

    /**
     * Get all groups
     */
    List<GroupDTO> getAllGroups();

    /**
     * Get group by ID
     */
    GroupDTO getGroupById(Long groupId);

    /**
     * Update a group
     */
    GroupDTO updateGroup(Long groupId, GroupRequest request);

    /**
     * Delete a group
     */
    void deleteGroup(Long groupId);

    /**
     * Add student to group
     */
    void addStudentToGroup(Long groupId, Long studentId);

    /**
     * Remove student from group
     */
    void removeStudentFromGroup(Long groupId, Long studentId);

    /**
     * Get all groups for a student
     */
    List<GroupDTO> getStudentGroups(Long studentId);

    /**
     * Get all groups for a teacher
     */
    List<GroupDTO> getTeacherGroups(Long teacherId);

    /**
     * Replace teacher for a group (admin only)
     */
    GroupDTO replaceGroupTeacher(Long groupId, Long newTeacherId);
}
