package com.sch.backend.service.impl;

import com.sch.backend.dto.whiteboard.WhiteboardResponse;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.entity.Whiteboard;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.repository.WhiteboardRepository;
import com.sch.backend.service.WhiteboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WhiteboardServiceImpl implements WhiteboardService {

    private final WhiteboardRepository whiteboardRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public WhiteboardResponse getOrCreate(Long groupId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Group not found"));
        if (!canView(group, user)) {
            throw new IllegalArgumentException("Access denied: you are not in this group");
        }
        Whiteboard wb = whiteboardRepository.findByGroupId(groupId).orElse(null);
        if (wb == null) {
            if (!isTeacherOrAdmin(group, user)) {
                throw new IllegalArgumentException("The teacher has not started the whiteboard for this group yet.");
            }
            wb = new Whiteboard();
            wb.setGroup(group);
            wb.setContent("[]");
            wb.setAllowStudentEdit(false);
            wb = whiteboardRepository.save(wb);
        }
        boolean canEdit = canEdit(wb, user);
        return new WhiteboardResponse(
                wb.getId(),
                wb.getGroup().getId(),
                wb.getGroup().getName(),
                wb.getContent(),
                wb.getAllowStudentEdit(),
                canEdit,
                wb.getUpdatedAt()
        );
    }

    private boolean isTeacherOrAdmin(Group group, User user) {
        return isAdmin(user) || isTeacherOfGroup(group, user);
    }

    @Override
    @Transactional
    public void updateContent(Long groupId, String content, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Whiteboard wb = whiteboardRepository.findByGroupId(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Whiteboard not found"));
        if (!canEdit(wb, user)) {
            throw new IllegalArgumentException("You do not have permission to edit this whiteboard");
        }
        wb.setContent(content != null ? content : "[]");
        whiteboardRepository.save(wb);
    }

    @Override
    @Transactional
    public void setAllowStudentEdit(Long groupId, boolean allowStudentEdit, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Whiteboard wb = whiteboardRepository.findByGroupId(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Whiteboard not found"));
        if (!isTeacherOrAdmin(wb.getGroup(), user)) {
            throw new IllegalArgumentException("Only the teacher can change edit permission");
        }
        wb.setAllowStudentEdit(allowStudentEdit);
        whiteboardRepository.save(wb);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canUserEdit(Long groupId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Whiteboard wb = whiteboardRepository.findByGroupId(groupId).orElse(null);
        if (wb == null) return false;
        return canEdit(wb, user);
    }

    private boolean isAdmin(User user) {
        return user.getRole() != null && user.getRole().getName() == Role.RoleType.ROLE_ADMIN;
    }

    private boolean isTeacherOfGroup(Group group, User user) {
        return group.getTeacher() != null && group.getTeacher().getId().equals(user.getId());
    }

    private boolean isStudentInGroup(Group group, User user) {
        return group.getStudents() != null
                && group.getStudents().stream().anyMatch(s -> s.getId().equals(user.getId()));
    }

    private boolean canView(Group group, User user) {
        return isAdmin(user) || isTeacherOfGroup(group, user) || isStudentInGroup(group, user);
    }

    private boolean canEdit(Whiteboard wb, User user) {
        if (isAdmin(user) || isTeacherOfGroup(wb.getGroup(), user)) return true;
        return Boolean.TRUE.equals(wb.getAllowStudentEdit()) && isStudentInGroup(wb.getGroup(), user);
    }
}
