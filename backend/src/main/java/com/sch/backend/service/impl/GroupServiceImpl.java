package com.sch.backend.service.impl;

import com.sch.backend.dto.GroupDTO;
import com.sch.backend.dto.GroupRequest;
import com.sch.backend.dto.StudentDTO;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.User;
import com.sch.backend.entity.Role;
import com.sch.backend.exception.BadRequestException;
import com.sch.backend.exception.EntityNotFoundException;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.GroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service implementation for Group management
 */
@Service
@RequiredArgsConstructor
@Transactional
public class GroupServiceImpl implements GroupService {

    private final GroupRepository groupRepository;
    private final UserRepository userRepository;

    @Override
    public GroupDTO createGroup(GroupRequest request) {
        // Validate teacher exists and has correct role
        User teacher = userRepository.findById(request.getTeacherId())
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));
        if (teacher.getRole() == null || teacher.getRole().getName() != Role.RoleType.ROLE_TEACHER) {
            throw new BadRequestException("The specified user does not have the teacher role");
        }

        // Create group
        Group group = new Group();
        group.setName(request.getName());
        group.setDescription(request.getDescription());
        group.setTeacher(teacher);
        group.setIsActive(true);

        Group saved = groupRepository.save(group);
        return convertToDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GroupDTO> getAllGroups() {
        List<Group> groups = groupRepository.findByIsActiveTrue();
        // No need to manually initialize - collections are FetchType.EAGER
        return groups.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public GroupDTO getGroupById(Long groupId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));
        return convertToDTO(group);
    }

    @Override
    public GroupDTO updateGroup(Long groupId, GroupRequest request) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        // Validate teacher exists if updating teacher
        if (!group.getTeacher().getId().equals(request.getTeacherId())) {
            User teacher = userRepository.findById(request.getTeacherId())
                    .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));
            group.setTeacher(teacher);
        }

        group.setName(request.getName());
        group.setDescription(request.getDescription());

        Group updated = groupRepository.save(group);
        return convertToDTO(updated);
    }

    @Override
    public void deleteGroup(Long groupId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));
        group.setIsActive(false);
        groupRepository.save(group);
    }

    @Override
    public void addStudentToGroup(Long groupId, Long studentId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found"));

        // Check if student is not already in group
        if (group.getStudents().contains(student)) {
            throw new BadRequestException("Student is already in this group");
        }

        group.getStudents().add(student);
        groupRepository.save(group);
    }

    @Override
    public void removeStudentFromGroup(Long groupId, Long studentId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found"));

        if (!group.getStudents().contains(student)) {
            throw new BadRequestException("Student is not in this group");
        }

        group.getStudents().remove(student);
        groupRepository.save(group);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GroupDTO> getStudentGroups(Long studentId) {
        // Verify student exists
        userRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found"));

        return groupRepository.findGroupsByStudentId(studentId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<GroupDTO> getTeacherGroups(Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));

        return groupRepository.findByTeacherAndIsActiveTrue(teacher)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public GroupDTO replaceGroupTeacher(Long groupId, Long newTeacherId) {
        Group group = groupRepository.findByIdAndIsActiveTrue(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Group not found"));

        User newTeacher = userRepository.findById(newTeacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));

        group.setTeacher(newTeacher);
        Group updated = groupRepository.save(group);
        return convertToDTO(updated);
    }

    private GroupDTO convertToDTO(Group group) {
        List<StudentDTO> students = group.getStudents().stream()
                .map(user -> new StudentDTO(
                        user.getId(),
                        user.getFirstName(),
                        user.getLastName(),
                        user.getEmail()
                ))
                .collect(Collectors.toList());

        return new GroupDTO(
                group.getId(),
                group.getName(),
                group.getDescription(),
                group.getTeacher().getFirstName() + " " + group.getTeacher().getLastName(),
                group.getTeacher().getId(),
                group.getIsActive(),
                group.getStudents().size(),
                group.getResources() != null ? group.getResources().size() : 0,
                students,
                group.getCreatedAt(),
                group.getUpdatedAt()
        );
    }
}
