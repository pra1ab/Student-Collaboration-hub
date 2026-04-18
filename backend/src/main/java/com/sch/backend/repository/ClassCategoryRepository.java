package com.sch.backend.repository;

import com.sch.backend.entity.ClassCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassCategoryRepository extends JpaRepository<ClassCategory, Long> {

    /** Classes owned by this teacher (createdBy = userId). */
    List<ClassCategory> findByCreatedById(Long createdById);
}
