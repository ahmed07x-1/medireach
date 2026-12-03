package medireach_backend.Verifier;

public class VerificationRequest {

    /*
     * For APPROVE:
     * note is optional.
     *
     * For REJECT:
     * note is required and acts as the rejection reason.
     */
    private String note;

    public VerificationRequest() {
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}