package com.sch.backend.repository;

import com.sch.backend.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {

    List<Resource> findByUploadedByIdOrderByCreatedAtDesc(Long uploadedById);

    @Query("SELECT r FROM Resource r JOIN r.classCategory c WHERE c.id IN :classCategoryIds ORDER BY r.createdAt DESC")
    List<Resource> findByClassCategoryIdInOrderByCreatedAtDesc(@Param("classCategoryIds") List<Long> classCategoryIds);
}
