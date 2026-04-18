package com.sch.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Meeting Entity - Stores Zoom meeting information with creator tracking
 */
@Entity
@Table(name = "meetings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String topic;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private LocalDateTime startTime;

    @Column(nullable = false)
    private Integer duration; // in minutes

    @Column(nullable = false, length = 100)
    private String timezone = "UTC";

    @Column(nullable = false, unique = true, length = 500)
    private String zoomMeetingId; // Zoom's meeting ID

    @Column(nullable = false, length = 1000)
    private String joinUrl; // Zoom URLs can be long

    @Column(length = 1000)
    private String startUrl; // Zoom URLs can be long

    @Column(length = 50)
    private String password;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator; // The teacher who created the meeting

    /**
     * The group this meeting is associated with (optional)
     * If set, the meeting is visible to all students in the group
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private Group group;

    /**
     * Teachers who are allowed to see and join this meeting
     * Many-to-many relationship: A meeting can be shared with multiple teachers
     */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "meeting_allowed_teachers",
        joinColumns = @JoinColumn(name = "meeting_id"),
        inverseJoinColumns = @JoinColumn(name = "teacher_id")
    )
    private java.util.Set<User> allowedTeachers = new java.util.HashSet<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
