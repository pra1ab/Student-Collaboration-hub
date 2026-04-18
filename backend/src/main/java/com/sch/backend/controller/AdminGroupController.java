package com.sch.backend.controller;

import com.sch.backend.dto.GroupDTO;
import com.sch.backend.dto.GroupRequest;
import com.sch.backend.service.GroupService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/admin/groups")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminGroupController {

    private final GroupService groupService;

    /**
     * Create a new group
     */
    @PostMapping
    public ResponseEntity<GroupDTO> createGroup(@Valid @RequestBody GroupRequest request) {
        GroupDTO group = groupService.createGroup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(group);
    }

    /**
     * Get all groups
     */
    @GetMapping
    public ResponseEntity<List<GroupDTO>> getAllGroups() {
        List<GroupDTO> groups = groupService.getAllGroups();
        return ResponseEntity.ok(groups);
    }

    /**
     * Get group by ID
     */
    @GetMapping("/{groupId}")
    public ResponseEntity<GroupDTO> getGroupById(@PathVariable Long groupId) {
        GroupDTO group = groupService.getGroupById(groupId);
        return ResponseEntity.ok(group);
    }

    /**
     * Update a group
     */
    @PutMapping("/{groupId}")
    public ResponseEntity<GroupDTO> updateGroup(
            @PathVariable Long groupId,
            @Valid @RequestBody GroupRequest request) {
        GroupDTO group = groupService.updateGroup(groupId, request);
        return ResponseEntity.ok(group);
    }

    /**
     * Delete a group (soft delete)
     */
    @DeleteMapping("/{groupId}")
    public ResponseEntity<Void> deleteGroup(@PathVariable Long groupId) {
        groupService.deleteGroup(groupId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Add student to group
     */
    @PostMapping("/{groupId}/students/{studentId}")
    public ResponseEntity<Void> addStudentToGroup(
            @PathVariable Long groupId,
            @PathVariable Long studentId) {
        groupService.addStudentToGroup(groupId, studentId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Remove student from group
     */
    @DeleteMapping("/{groupId}/students/{studentId}")
    public ResponseEntity<Void> removeStudentFromGroup(
            @PathVariable Long groupId,
            @PathVariable Long studentId) {
        groupService.removeStudentFromGroup(groupId, studentId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Replace teacher for a group
     */
    @PutMapping("/{groupId}/teacher/{newTeacherId}")
    public ResponseEntity<GroupDTO> replaceGroupTeacher(
            @PathVariable Long groupId,
            @PathVariable Long newTeacherId) {
        GroupDTO group = groupService.replaceGroupTeacher(groupId, newTeacherId);
        return ResponseEntity.ok(group);
    }
}
