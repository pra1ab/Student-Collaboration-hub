package com.sch.backend.repository;

import com.sch.backend.entity.Meeting;
import com.sch.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    
    /**
     * Find all meetings created by a specific user
     */
    List<Meeting> findByCreatorOrderByStartTimeDesc(User creator);
    
    /**
     * Find a meeting by Zoom meeting ID
     */
    Optional<Meeting> findByZoomMeetingId(String zoomMeetingId);
    
    /**
     * Find all upcoming meetings for a specific user
     */
    List<Meeting> findByCreatorAndStartTimeAfterOrderByStartTimeAsc(User creator, java.time.LocalDateTime now);
    
    /**
     * Find all meetings accessible by a user (either creator, in allowed teachers list, or student in group)
     * This includes:
     * - Meetings created by the user
     * - Meetings where the user is in the allowedTeachers set
     * - Meetings associated with groups where the user is a student
     */
    @Query("SELECT DISTINCT m FROM Meeting m " +
           "LEFT JOIN m.allowedTeachers at " +
           "LEFT JOIN m.group g " +
           "LEFT JOIN g.students s " +
           "WHERE m.creator = :user OR at = :user OR s = :user " +
           "ORDER BY m.startTime DESC")
    List<Meeting> findAccessibleMeetingsByUser(@Param("user") User user);
}
