package com.sch.backend.service.impl;

import com.sch.backend.dto.task.*;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.Task;
import com.sch.backend.entity.TaskSubmission;
import com.sch.backend.entity.User;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.TaskRepository;
import com.sch.backend.repository.TaskSubmissionRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.service.TaskService;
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

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final TaskSubmissionRepository submissionRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;

    @Value("${task.upload-dir:uploads/submissions}")
    private String uploadDir;

    @Override
    public TaskDTO createTask(CreateTaskRequest request, Long teacherId) {
        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new IllegalArgumentException("Group not found"));
        if (!group.getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("You are not the teacher of this group");
        }
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setGroup(group);
        task.setTeacher(teacher);
        task.setDueDate(request.getDueDate());
        task.setMaxScore(request.getMaxScore() != null ? request.getMaxScore() : 100);
        task.setIsActive(true);

        return toDTO(taskRepository.save(task));
    }

    @Override
    public TaskDTO updateTask(Long taskId, CreateTaskRequest request, Long teacherId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (!task.getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("You are not the teacher of this task");
        }
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        if (request.getMaxScore() != null) task.setMaxScore(request.getMaxScore());
        return toDTO(taskRepository.save(task));
    }

    @Override
    public void deleteTask(Long taskId, Long teacherId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (!task.getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("You are not the teacher of this task");
        }
        task.setIsActive(false);
        taskRepository.save(task);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDTO> getTeacherTasks(Long teacherId) {
        return taskRepository.findByTeacherIdAndIsActiveTrueOrderByCreatedAtDesc(teacherId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDTO> getGroupTasks(Long groupId, Long teacherId) {
        return taskRepository.findByGroupIdAndIsActiveTrueOrderByCreatedAtDesc(groupId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskSubmissionDTO> getTaskSubmissions(Long taskId, Long teacherId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (!task.getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("You are not the teacher of this task");
        }
        return submissionRepository.findByTaskIdOrderBySubmittedAtDesc(taskId)
                .stream().map(this::toSubmissionDTO).collect(Collectors.toList());
    }

    @Override
    public TaskSubmissionDTO gradeSubmission(Long submissionId, GradeSubmissionRequest request, Long teacherId) {
        TaskSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found"));
        if (!submission.getTask().getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("You are not the teacher of this task");
        }
        submission.setScore(request.getScore());
        submission.setFeedback(request.getFeedback());
        submission.setStatus(TaskSubmission.Status.GRADED);
        return toSubmissionDTO(submissionRepository.save(submission));
    }

    @Override
    @Transactional(readOnly = true)
    public String getSubmissionFilePath(Long submissionId, Long teacherId) {
        TaskSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found"));
        if (!submission.getTask().getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("Access denied");
        }
        return submission.getFileUrl();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDTO> getStudentTasks(Long studentId) {
        return taskRepository.findByStudentId(studentId)
                .stream().map(t -> toDTOForStudent(t, studentId)).collect(Collectors.toList());
    }

    @Override
    public TaskSubmissionDTO submitTask(Long taskId, String content, MultipartFile file, Long studentId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        if ((content == null || content.isBlank()) && (file == null || file.isEmpty())) {
            throw new IllegalArgumentException("Submission must include text content or a PDF file");
        }

        TaskSubmission submission = submissionRepository
                .findByTaskIdAndStudentId(taskId, studentId)
                .orElse(new TaskSubmission());

        submission.setTask(task);
        submission.setStudent(student);
        submission.setContent(content);
        submission.setStatus(TaskSubmission.Status.SUBMITTED);
        submission.setScore(null);
        submission.setFeedback(null);

        if (file != null && !file.isEmpty()) {
            String fileUrl = storeFile(file, studentId, taskId);
            submission.setFileUrl(fileUrl);
        }

        return toSubmissionDTO(submissionRepository.save(submission));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskSubmissionDTO> getStudentSubmissions(Long studentId) {
        return submissionRepository.findByStudentIdOrderBySubmittedAtDesc(studentId)
                .stream().map(this::toSubmissionDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TaskSubmissionDTO getStudentSubmissionForTask(Long taskId, Long studentId) {
        return submissionRepository.findByTaskIdAndStudentId(taskId, studentId)
                .map(this::toSubmissionDTO)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public String getSubmissionFilePathForStudent(Long submissionId, Long studentId) {
        TaskSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found"));
        if (!submission.getStudent().getId().equals(studentId)) {
            throw new SecurityException("Access denied");
        }
        return submission.getFileUrl();
    }

    private String storeFile(MultipartFile file, Long studentId, Long taskId) {
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new IllegalArgumentException("Only PDF files are allowed");
        }
        if (file.getSize() > 52428800) {
            throw new IllegalArgumentException("File size exceeds 50MB limit");
        }
        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
            String fileName = UUID.randomUUID() + ".pdf";
            Path target = root.resolve(fileName);
            file.transferTo(target.toFile());
            log.info("Submission file saved: student={}, task={}, file={}", studentId, taskId, fileName);
            return uploadDir + "/" + fileName;
        } catch (IOException e) {
            log.error("Failed to save submission file", e);
            throw new RuntimeException("Failed to save file");
        }
    }

    private TaskDTO toDTO(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setGroupId(task.getGroup().getId());
        dto.setGroupName(task.getGroup().getName());
        dto.setTeacherId(task.getTeacher().getId());
        dto.setTeacherName(task.getTeacher().getFirstName() + " " + task.getTeacher().getLastName());
        dto.setDueDate(task.getDueDate());
        dto.setMaxScore(task.getMaxScore());
        dto.setIsActive(task.getIsActive());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setSubmissionCount(submissionRepository.countByTaskId(task.getId()));
        return dto;
    }

    private TaskDTO toDTOForStudent(Task task, Long studentId) {
        TaskDTO dto = toDTO(task);
        submissionRepository.findByTaskIdAndStudentId(task.getId(), studentId).ifPresent(sub -> {
            dto.setSubmissionStatus(sub.getStatus().name());
            dto.setSubmissionScore(sub.getScore());
        });
        return dto;
    }

    private TaskSubmissionDTO toSubmissionDTO(TaskSubmission sub) {
        TaskSubmissionDTO dto = new TaskSubmissionDTO();
        dto.setId(sub.getId());
        dto.setTaskId(sub.getTask().getId());
        dto.setTaskTitle(sub.getTask().getTitle());
        dto.setStudentId(sub.getStudent().getId());
        dto.setStudentFirstName(sub.getStudent().getFirstName());
        dto.setStudentLastName(sub.getStudent().getLastName());
        dto.setStudentEmail(sub.getStudent().getEmail());
        dto.setContent(sub.getContent());
        dto.setFileUrl(sub.getFileUrl());
        dto.setHasFile(sub.getFileUrl() != null && !sub.getFileUrl().isEmpty());
        dto.setSubmittedAt(sub.getSubmittedAt());
        dto.setScore(sub.getScore());
        dto.setFeedback(sub.getFeedback());
        dto.setStatus(sub.getStatus().name());
        dto.setUpdatedAt(sub.getUpdatedAt());
        return dto;
    }
}
