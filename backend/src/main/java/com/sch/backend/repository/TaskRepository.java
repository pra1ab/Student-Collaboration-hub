package com.sch.backend.repository;

import com.sch.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByGroupIdAndIsActiveTrueOrderByCreatedAtDesc(Long groupId);

    List<Task> findByTeacherIdAndIsActiveTrueOrderByCreatedAtDesc(Long teacherId);

    @Query("SELECT t FROM Task t WHERE t.group.id IN " +
           "(SELECT g.id FROM Group g JOIN g.students s WHERE s.id = :studentId) " +
           "AND t.isActive = true ORDER BY t.createdAt DESC")
    List<Task> findByStudentId(Long studentId);
}
