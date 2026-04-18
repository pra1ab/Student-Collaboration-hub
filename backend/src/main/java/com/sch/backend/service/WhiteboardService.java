package com.sch.backend.service;

import com.sch.backend.dto.whiteboard.WhiteboardResponse;

public interface WhiteboardService {

    WhiteboardResponse getOrCreate(Long groupId, String userEmail);

    void updateContent(Long groupId, String content, String userEmail);

    void setAllowStudentEdit(Long groupId, boolean allowStudentEdit, String userEmail);

    boolean canUserEdit(Long groupId, String userEmail);
}
