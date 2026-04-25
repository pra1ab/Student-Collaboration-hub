package com.sch.backend.controller;

import com.sch.backend.dto.task.*;
import com.sch.backend.security.jwt.JwtUtils;
import com.sch.backend.service.TaskService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/teacher/tasks")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
@Slf4j
public class TeacherTaskController {

    private final TaskService taskService;
    private final JwtUtils jwtUtils;

    @PostMapping
    public ResponseEntity<TaskDTO> createTask(
            @Valid @RequestBody CreateTaskRequest request,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(request, teacherId));
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<TaskDTO> updateTask(
            @PathVariable Long taskId,
            @Valid @RequestBody CreateTaskRequest request,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.updateTask(taskId, request, teacherId));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long taskId,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        taskService.deleteTask(taskId, teacherId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<TaskDTO>> getTeacherTasks(HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.getTeacherTasks(teacherId));
    }

    @GetMapping("/group/{groupId}")
    public ResponseEntity<List<TaskDTO>> getGroupTasks(
            @PathVariable Long groupId,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.getGroupTasks(groupId, teacherId));
    }

    @GetMapping("/{taskId}/submissions")
    public ResponseEntity<List<TaskSubmissionDTO>> getSubmissions(
            @PathVariable Long taskId,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.getTaskSubmissions(taskId, teacherId));
    }

    @PutMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<TaskSubmissionDTO> gradeSubmission(
            @PathVariable Long submissionId,
            @RequestBody GradeSubmissionRequest request,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.gradeSubmission(submissionId, request, teacherId));
    }

    @GetMapping("/submissions/{submissionId}/file")
    public ResponseEntity<Resource> downloadSubmissionFile(
            @PathVariable Long submissionId,
            HttpServletRequest httpRequest) {
        Long teacherId = jwtUtils.getUserIdFromRequest(httpRequest);
        String filePath = taskService.getSubmissionFilePath(submissionId, teacherId);
        if (filePath == null || filePath.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        try {
            Path file = Paths.get(filePath).toAbsolutePath().normalize();
            Path uploadsDir = Paths.get("uploads").toAbsolutePath().normalize();
            if (!file.startsWith(uploadsDir)) {
                log.error("Attempted access outside uploads dir: {}", file);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            if (!Files.exists(file)) {
                return ResponseEntity.notFound().build();
            }
            Resource resource = new FileSystemResource(file);
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"submission.pdf\"")
                    .body(resource);
        } catch (Exception e) {
            log.error("Error serving submission file", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
