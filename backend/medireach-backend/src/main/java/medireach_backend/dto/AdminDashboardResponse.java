package medireach_backend.dto;

import java.util.List;

public class AdminDashboardResponse {

    private String adminName;
    private long totalUsers;
    private long activeNgos;
    private long pendingApprovals;
    private long totalDonations;
    private long distributed;
    private long flaggedDonations;
    private List<AdminDashboardNgoResponse> pendingNgos;

    public AdminDashboardResponse(
            String adminName,
            long totalUsers,
            long activeNgos,
            long pendingApprovals,
            long totalDonations,
            long distributed,
            long flaggedDonations,
            List<AdminDashboardNgoResponse> pendingNgos) {

        this.adminName = adminName;
        this.totalUsers = totalUsers;
        this.activeNgos = activeNgos;
        this.pendingApprovals = pendingApprovals;
        this.totalDonations = totalDonations;
        this.distributed = distributed;
        this.flaggedDonations = flaggedDonations;
        this.pendingNgos = pendingNgos;
    }

    public String getAdminName() {
        return adminName;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getActiveNgos() {
        return activeNgos;
    }

    public long getPendingApprovals() {
        return pendingApprovals;
    }

    public long getTotalDonations() {
        return totalDonations;
    }

    public long getDistributed() {
        return distributed;
    }

    public long getFlaggedDonations() {
        return flaggedDonations;
    }

    public List<AdminDashboardNgoResponse> getPendingNgos() {
        return pendingNgos;
    }
}