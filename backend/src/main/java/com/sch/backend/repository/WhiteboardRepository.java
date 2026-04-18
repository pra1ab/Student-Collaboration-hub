package com.sch.backend.repository;

import com.sch.backend.entity.Whiteboard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WhiteboardRepository extends JpaRepository<Whiteboard, Long> {

    Optional<Whiteboard> findByGroupId(Long groupId);
}
