package medireach_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // =====================================================
    // GET ALL NOTIFICATIONS OF A USER
    // =====================================================

    List<Notification> findByUserIdOrderByCreatedAtDesc(
            Long userId
    );

    // =====================================================
    // GET ONLY UNREAD NOTIFICATIONS
    // =====================================================

    List<Notification> findByUserIdAndReadFalseOrderByCreatedAtDesc(
            Long userId
    );

    // =====================================================
    // COUNT UNREAD NOTIFICATIONS
    // =====================================================

    long countByUserIdAndReadFalse(
            Long userId
    );
}