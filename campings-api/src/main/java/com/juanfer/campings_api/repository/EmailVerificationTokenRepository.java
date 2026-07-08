package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {
    Optional<EmailVerificationToken> findByToken(String token);

    /** Elimina los tokens previos de un usuario antes de emitir uno nuevo. */
    void deleteByUser_Id(Long userId);
}
