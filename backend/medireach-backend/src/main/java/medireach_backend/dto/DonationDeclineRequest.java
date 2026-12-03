package medireach_backend.dto;

public class DonationDeclineRequest {

    private String reason;


    public DonationDeclineRequest() {
    }


    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}