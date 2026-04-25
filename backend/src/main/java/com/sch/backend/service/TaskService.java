package com.sch.backend.service;

import com.sch.backend.dto.task.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface TaskService {

    // Teacher operations
    TaskDTO createTask(CreateTaskRequest request, Long teacherId);
    TaskDTO updateTask(Long taskId, CreateTaskRequest request, Long teacherId);
    void deleteTask(Long taskId, Long teacherId);
    List<TaskDTO> getTeacherTasks(Long teacherId);
    List<TaskDTO> getGroupTasks(Long groupId, Long teacherId);
    List<TaskSubmissionDTO> getTaskSubmissions(Long taskId, Long teacherId);
    TaskSubmissionDTO gradeSubmission(Long submissionId, GradeSubmissionRequest request, Long teacherId);
    String getSubmissionFilePath(Long submissionId, Long teacherId);

    // Student operations
    List<TaskDTO> getStudentTasks(Long studentId);
    TaskSubmissionDTO submitTask(Long taskId, String content, MultipartFile file, Long studentId);
    List<TaskSubmissionDTO> getStudentSubmissions(Long studentId);
    TaskSubmissionDTO getStudentSubmissionForTask(Long taskId, Long studentId);
    String getSubmissionFilePathForStudent(Long submissionId, Long studentId);
}
