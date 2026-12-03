package medireach_backend.Verifier;

import java.util.List;

import medireach_backend.entity.Donation;

public class ReviewedDonationsResponse {

    private List<Donation> donations;

    private long totalCount;

    private long approvedCount;

    private long rejectedCount;


    public ReviewedDonationsResponse() {
    }


    public ReviewedDonationsResponse(
            List<Donation> donations,
            long approvedCount,
            long rejectedCount) {

        this.donations = donations;

        this.approvedCount = approvedCount;

        this.rejectedCount = rejectedCount;

        this.totalCount = approvedCount + rejectedCount;
    }


    public List<Donation> getDonations() {
        return donations;
    }

    public void setDonations(List<Donation> donations) {
        this.donations = donations;
    }


    public long getTotalCount() {
        return totalCount;
    }

    public void setTotalCount(long totalCount) {
        this.totalCount = totalCount;
    }


    public long getApprovedCount() {
        return approvedCount;
    }

    public void setApprovedCount(long approvedCount) {
        this.approvedCount = approvedCount;
    }


    public long getRejectedCount() {
        return rejectedCount;
    }

    public void setRejectedCount(long rejectedCount) {
        this.rejectedCount = rejectedCount;
    }
}