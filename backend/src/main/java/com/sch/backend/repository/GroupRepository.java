package com.sch.backend.repository;

import com.sch.backend.entity.Group;
import com.sch.backend.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Group entity
 */
@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    // Find all active groups with eager loading of students
    @EntityGraph(attributePaths = {"students", "teacher"})
    List<Group> findByIsActiveTrue();

    // Find groups by teacher with eager loading
    @EntityGraph(attributePaths = {"students"})
    List<Group> findByTeacherAndIsActiveTrue(User teacher);

    // Find all groups for a specific student
    @EntityGraph(attributePaths = {"students", "teacher"})
    @Query("SELECT g FROM Group g JOIN g.students s WHERE s.id = :studentId AND g.isActive = true")
    List<Group> findGroupsByStudentId(@Param("studentId") Long studentId);

    // Find a group with all students
    @EntityGraph(attributePaths = {"students", "teacher"})
    Optional<Group> findByIdAndIsActiveTrue(Long id);

    // Check if student is in group
    @Query("SELECT CASE WHEN COUNT(g) > 0 THEN true ELSE false END FROM Group g JOIN g.students s WHERE g.id = :groupId AND s.id = :studentId")
    boolean isStudentInGroup(@Param("groupId") Long groupId, @Param("studentId") Long studentId);
}
