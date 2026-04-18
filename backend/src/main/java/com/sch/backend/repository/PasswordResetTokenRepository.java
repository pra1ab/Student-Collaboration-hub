package com.sch.backend.repository;

import com.sch.backend.entity.PasswordResetToken;
import com.sch.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    /**
     * Find password reset token by user email
     */
    @Query("SELECT t FROM PasswordResetToken t WHERE t.user.email = :email")
    Optional<PasswordResetToken> findByUserEmail(@Param("email") String email);

    /**
     * Find password reset token by user
     */
    Optional<PasswordResetToken> findByUser(User user);

    /**
     * Delete password reset token by user
     */
    void deleteByUser(User user);
}
