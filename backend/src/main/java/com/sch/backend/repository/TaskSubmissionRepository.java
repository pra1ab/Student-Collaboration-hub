package com.sch.backend.repository;

import com.sch.backend.entity.TaskSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskSubmissionRepository extends JpaRepository<TaskSubmission, Long> {

    List<TaskSubmission> findByTaskIdOrderBySubmittedAtDesc(Long taskId);

    List<TaskSubmission> findByStudentIdOrderBySubmittedAtDesc(Long studentId);

    Optional<TaskSubmission> findByTaskIdAndStudentId(Long taskId, Long studentId);

    int countByTaskId(Long taskId);
}
