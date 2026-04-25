package com.sch.backend.controller;

import com.sch.backend.dto.task.TaskDTO;
import com.sch.backend.dto.task.TaskSubmissionDTO;
import com.sch.backend.security.jwt.JwtUtils;
import com.sch.backend.service.TaskService;
import jakarta.servlet.http.HttpServletRequest;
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
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/student/tasks")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
@Slf4j
public class StudentTaskController {

    private final TaskService taskService;
    private final JwtUtils jwtUtils;

    @GetMapping
    public ResponseEntity<List<TaskDTO>> getMyTasks(HttpServletRequest httpRequest) {
        Long studentId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.getStudentTasks(studentId));
    }

    @PostMapping(value = "/{taskId}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TaskSubmissionDTO> submitTask(
            @PathVariable Long taskId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "file", required = false) MultipartFile file,
            HttpServletRequest httpRequest) {
        Long studentId = jwtUtils.getUserIdFromRequest(httpRequest);
        TaskSubmissionDTO dto = taskService.submitTask(taskId, content, file, studentId);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<TaskSubmissionDTO>> getMySubmissions(HttpServletRequest httpRequest) {
        Long studentId = jwtUtils.getUserIdFromRequest(httpRequest);
        return ResponseEntity.ok(taskService.getStudentSubmissions(studentId));
    }

    @GetMapping("/{taskId}/submission")
    public ResponseEntity<TaskSubmissionDTO> getMySubmissionForTask(
            @PathVariable Long taskId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtUtils.getUserIdFromRequest(httpRequest);
        TaskSubmissionDTO dto = taskService.getStudentSubmissionForTask(taskId, studentId);
        if (dto == null) return ResponseEntity.noContent().build();
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/submissions/{submissionId}/file")
    public ResponseEntity<Resource> downloadSubmissionFile(
            @PathVariable Long submissionId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtUtils.getUserIdFromRequest(httpRequest);
        String filePath = taskService.getSubmissionFilePathForStudent(submissionId, studentId);
        return serveFile(filePath);
    }

    private ResponseEntity<Resource> serveFile(String filePath) {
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
