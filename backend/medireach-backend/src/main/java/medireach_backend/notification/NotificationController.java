package medireach_backend.notification;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import medireach_backend.entity.Notification;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // =====================================================
    // GET CURRENT LOGGED-IN USER
    // =====================================================

    private Long getCurrentUserId() {

        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        User user =
                userRepository.findByEmail(email);

        if (user == null) {

            throw new RuntimeException(
                    "Logged-in user not found"
            );
        }

        return user.getId();
    }

    // =====================================================
    // GET ALL NOTIFICATIONS
    // =====================================================

    @GetMapping
    public ResponseEntity<List<Notification>>
            getNotifications() {

        Long userId =
                getCurrentUserId();

        return ResponseEntity.ok(
                notificationService
                        .getUserNotifications(userId)
        );
    }

    // =====================================================
    // GET UNREAD NOTIFICATIONS
    // =====================================================

    @GetMapping("/unread")
    public ResponseEntity<List<Notification>>
            getUnreadNotifications() {

        Long userId =
                getCurrentUserId();

        return ResponseEntity.ok(
                notificationService
                        .getUnreadNotifications(userId)
        );
    }

    // =====================================================
    // GET UNREAD COUNT
    // =====================================================

    @GetMapping("/unread-count")
    public ResponseEntity<Long>
            getUnreadCount() {

        Long userId =
                getCurrentUserId();

        return ResponseEntity.ok(
                notificationService
                        .getUnreadCount(userId)
        );
    }

    // =====================================================
    // MARK ONE AS READ
    // =====================================================

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification>
            markAsRead(
                    @PathVariable Long id) {

        Long userId =
                getCurrentUserId();

        return ResponseEntity.ok(
                notificationService
                        .markAsRead(
                                id,
                                userId
                        )
        );
    }

    // =====================================================
    // MARK ALL AS READ
    // =====================================================

    @PutMapping("/read-all")
    public ResponseEntity<String>
            markAllAsRead() {

        Long userId =
                getCurrentUserId();

        notificationService
                .markAllAsRead(userId);

        return ResponseEntity.ok(
                "All notifications marked as read"
        );
    }
}