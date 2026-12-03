package medireach_backend.Verifier;

import medireach_backend.entity.Donation;

public class DonationReviewResponse {

    private Donation donation;

    private long donorVerifiedCount;

    private long donorRejectedCount;


    public DonationReviewResponse() {
    }


    public DonationReviewResponse(
            Donation donation,
            long donorVerifiedCount,
            long donorRejectedCount) {

        this.donation = donation;
        this.donorVerifiedCount = donorVerifiedCount;
        this.donorRejectedCount = donorRejectedCount;
    }


    public Donation getDonation() {
        return donation;
    }

    public void setDonation(Donation donation) {
        this.donation = donation;
    }


    public long getDonorVerifiedCount() {
        return donorVerifiedCount;
    }

    public void setDonorVerifiedCount(long donorVerifiedCount) {
        this.donorVerifiedCount = donorVerifiedCount;
    }


    public long getDonorRejectedCount() {
        return donorRejectedCount;
    }

    public void setDonorRejectedCount(long donorRejectedCount) {
        this.donorRejectedCount = donorRejectedCount;
    }
}