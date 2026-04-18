package com.sch.backend.repository;

import com.sch.backend.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Role Repository - DAO layer for Role entity
 * Following Interface Segregation Principle
 */
@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

    /**
     * Find role by name
     */
    Optional<Role> findByName(Role.RoleType name);

    /**
     * Check if role exists by name
     */
    Boolean existsByName(Role.RoleType name);
}
