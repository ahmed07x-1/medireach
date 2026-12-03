package medireach_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.PasswordResetToken;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken>
    findTopByEmailAndUsedFalseOrderByIdDesc(String email);
}