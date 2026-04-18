package com.sch.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * One whiteboard per group. Content is JSON array of strokes.
 * Only students in this group can see it; only teacher (or students when allowed) can edit.
 */
@Entity
@Table(name = "whiteboards", uniqueConstraints = @UniqueConstraint(columnNames = "group_id"))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Whiteboard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false, unique = true)
    private Group group;

    /** JSON array of stroke objects: [{ points: [{x,y},...], color, width }, ...] */
    @Column(name = "content", columnDefinition = "TEXT")
    private String content = "[]";

    /** When true, students in the class can draw; when false, only teacher can. */
    @Column(nullable = false)
    private Boolean allowStudentEdit = false;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
