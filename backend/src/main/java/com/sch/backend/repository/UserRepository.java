package com.sch.backend.repository;

import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * User Repository - DAO layer for User entity
 * Following Interface Segregation Principle
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find user by username
     */
    Optional<User> findByUsername(String username);

    /**
     * Find user by email
     */
    Optional<User> findByEmail(String email);

    /**
     * Find user by username or email
     */
    Optional<User> findByUsernameOrEmail(String username, String email);

    /**
     * Check if username exists
     */
    Boolean existsByUsername(String username);

    /**
     * Check if email exists
     */
    Boolean existsByEmail(String email);
    
    /**
     * Find all users with TEACHER or ADMIN role
     */
    @Query("SELECT u FROM User u WHERE u.role.name IN :roleTypes")
    List<User> findByRoleNameIn(@Param("roleTypes") List<Role.RoleType> roleTypes);

    /**
     * Find all users with their class categories eagerly loaded
     */
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.classCategories")
    List<User> findAllWithClassCategories();

    /**
     * Find users by role names with their class categories eagerly loaded
     */
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.classCategories WHERE u.role.name IN :roleTypes")
    List<User> findByRoleNameInWithClassCategories(@Param("roleTypes") List<Role.RoleType> roleTypes);

    /**
     * Find all users (students) that belong to the given class category
     */
    @Query("SELECT u FROM User u JOIN u.classCategories c WHERE c.id = :classCategoryId")
    List<User> findByClassCategoryId(@Param("classCategoryId") Long classCategoryId);
}
