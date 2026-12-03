package medireach_backend.Verifier;

public class VerifierDashboardResponse {

    private long pendingCount;

    private long approvedToday;

    private long rejectedToday;

    private long totalReviewed;

    private double avgReviewTimeMinutes;


    public VerifierDashboardResponse() {
    }


    public VerifierDashboardResponse(
            long pendingCount,
            long approvedToday,
            long rejectedToday,
            long totalReviewed,
            double avgReviewTimeMinutes) {

        this.pendingCount = pendingCount;

        this.approvedToday = approvedToday;

        this.rejectedToday = rejectedToday;

        this.totalReviewed = totalReviewed;

        this.avgReviewTimeMinutes = avgReviewTimeMinutes;
    }


    public long getPendingCount() {
        return pendingCount;
    }

    public void setPendingCount(long pendingCount) {
        this.pendingCount = pendingCount;
    }


    public long getApprovedToday() {
        return approvedToday;
    }

    public void setApprovedToday(long approvedToday) {
        this.approvedToday = approvedToday;
    }


    public long getRejectedToday() {
        return rejectedToday;
    }

    public void setRejectedToday(long rejectedToday) {
        this.rejectedToday = rejectedToday;
    }


    public long getTotalReviewed() {
        return totalReviewed;
    }

    public void setTotalReviewed(long totalReviewed) {
        this.totalReviewed = totalReviewed;
    }


    public double getAvgReviewTimeMinutes() {
        return avgReviewTimeMinutes;
    }

    public void setAvgReviewTimeMinutes(double avgReviewTimeMinutes) {
        this.avgReviewTimeMinutes = avgReviewTimeMinutes;
    }
}