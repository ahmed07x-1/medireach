package medireach_backend.notification;

import java.util.List;

import org.springframework.stereotype.Service;

import medireach_backend.entity.Notification;
import medireach_backend.repository.NotificationRepository;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(
            NotificationRepository notificationRepository) {

        this.notificationRepository = notificationRepository;
    }

    // =====================================================
    // GET ALL NOTIFICATIONS
    // =====================================================

    public List<Notification> getUserNotifications(
            Long userId) {

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    // =====================================================
    // GET UNREAD NOTIFICATIONS
    // =====================================================

    public List<Notification> getUnreadNotifications(
            Long userId) {

        return notificationRepository
                .findByUserIdAndReadFalseOrderByCreatedAtDesc(
                        userId
                );
    }

    // =====================================================
    // GET UNREAD COUNT
    // =====================================================

    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByUserIdAndReadFalse(userId);
    }

    // =====================================================
    // CREATE NOTIFICATION
    // =====================================================

    public Notification createNotification(
            Long userId,
            String title,
            String message,
            String type,
            Long donationId) {

        if (userId == null) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        if (title == null || title.isBlank()) {
            throw new RuntimeException(
                    "Notification title is required"
            );
        }

        if (message == null || message.isBlank()) {
            throw new RuntimeException(
                    "Notification message is required"
            );
        }

        Notification notification =
                new Notification(
                        userId,
                        title,
                        message,
                        type,
                        donationId
                );

        return notificationRepository.save(
                notification
        );
    }

    // =====================================================
    // DONATION APPROVED
    // =====================================================

    public Notification notifyDonationApproved(
            Long donorId,
            Long donationId,
            String medicineName) {

        return createNotification(
                donorId,
                "Donation Approved",
                "Your donation of "
                        + medicineName
                        + " has been verified and approved.",
                "DONATION_APPROVED",
                donationId
        );
    }

    // =====================================================
    // DONATION REJECTED
    // =====================================================

    public Notification notifyDonationRejected(
            Long donorId,
            Long donationId,
            String medicineName,
            String reason) {

        String message =
                "Your donation of "
                        + medicineName
                        + " was rejected.";

        if (reason != null
                && !reason.isBlank()) {

            message +=
                    " Reason: "
                            + reason;
        }

        return createNotification(
                donorId,
                "Donation Rejected",
                message,
                "DONATION_REJECTED",
                donationId
        );
    }

    // =====================================================
    // NGO ACCEPTED DONATION
    // =====================================================

    public Notification notifyNgoAccepted(
            Long donorId,
            Long donationId,
            String medicineName,
            String ngoName) {

        return createNotification(
                donorId,
                "Donation Accepted",
                ngoName
                        + " has accepted your donation of "
                        + medicineName
                        + ".",
                "NGO_ACCEPTED",
                donationId
        );
    }

    // =====================================================
    // DONATION COLLECTED
    // =====================================================

    public Notification notifyDonationCollected(
            Long donorId,
            Long donationId,
            String medicineName) {

        return createNotification(
                donorId,
                "Medicine Collected",
                "Your donated medicine "
                        + medicineName
                        + " has been collected successfully.",
                "DONATION_COLLECTED",
                donationId
        );
    }

    // =====================================================
    // DONATION DISTRIBUTED
    // =====================================================

    public Notification notifyDonationDistributed(
            Long donorId,
            Long donationId,
            String medicineName) {

        return createNotification(
                donorId,
                "Medicine Distributed",
                "Your donated medicine "
                        + medicineName
                        + " has been distributed to someone in need.",
                "DONATION_DISTRIBUTED",
                donationId
        );
    }

    // =====================================================
    // MARK ONE NOTIFICATION AS READ
    // =====================================================

    public Notification markAsRead(
            Long notificationId,
            Long userId) {

        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"
                                )
                        );

        // Security check
        if (!notification.getUserId()
                .equals(userId)) {

            throw new RuntimeException(
                    "You are not allowed to access this notification"
            );
        }

        notification.setRead(true);

        return notificationRepository.save(
                notification
        );
    }

    // =====================================================
    // MARK ALL NOTIFICATIONS AS READ
    // =====================================================

    public void markAllAsRead(Long userId) {

        List<Notification> notifications =
                notificationRepository
                        .findByUserIdAndReadFalseOrderByCreatedAtDesc(
                                userId
                        );

        for (Notification notification :
                notifications) {

            notification.setRead(true);
        }

        notificationRepository.saveAll(
                notifications
        );
    }
}