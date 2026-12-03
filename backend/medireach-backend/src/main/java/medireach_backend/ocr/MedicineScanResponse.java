package medireach_backend.ocr;

import java.time.LocalDate;

public class MedicineScanResponse {

    private String medicineName;
    private String category;
    private LocalDate expiryDate;
    private String photoUrl;
    private boolean flagged;
    private String flagReason;
    private String message;

    public MedicineScanResponse() {
    }

    public MedicineScanResponse(
            String medicineName,
            String category,
            LocalDate expiryDate,
            String photoUrl,
            boolean flagged,
            String flagReason,
            String message) {

        this.medicineName = medicineName;
        this.category = category;
        this.expiryDate = expiryDate;
        this.photoUrl = photoUrl;
        this.flagged = flagged;
        this.flagReason = flagReason;
        this.message = message;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public boolean isFlagged() {
        return flagged;
    }

    public void setFlagged(boolean flagged) {
        this.flagged = flagged;
    }

    public String getFlagReason() {
        return flagReason;
    }

    public void setFlagReason(String flagReason) {
        this.flagReason = flagReason;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
