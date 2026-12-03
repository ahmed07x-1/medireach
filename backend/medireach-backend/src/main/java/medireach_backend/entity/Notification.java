package medireach_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    private String title;

    @Column(length = 1000)
    private String message;

    private String type;

    /*
     * "read" can cause SQL problems in MySQL.
     * Therefore we keep the Java field as "read"
     * but store it in MySQL as "is_read".
     */
    @Column(name = "is_read", nullable = false)
    private boolean read;

    private LocalDateTime createdAt;

    private Long donationId;

    public Notification() {
    }

    public Notification(
            Long userId,
            String title,
            String message,
            String type,
            Long donationId) {

        this.userId = userId;
        this.title = title;
        this.message = message;
        this.type = type;
        this.donationId = donationId;
        this.read = false;
        this.createdAt = LocalDateTime.now();
    }

    // ==============================
    // GETTERS
    // ==============================

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getTitle() {
        return title;
    }

    public String getMessage() {
        return message;
    }

    public String getType() {
        return type;
    }

    public boolean isRead() {
        return read;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Long getDonationId() {
        return donationId;
    }

    // ==============================
    // SETTERS
    // ==============================

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setRead(boolean read) {
        this.read = read;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setDonationId(Long donationId) {
        this.donationId = donationId;
    }
}