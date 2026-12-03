package medireach_backend.Verifier;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.stereotype.Service;

import medireach_backend.entity.Donation;
import medireach_backend.notification.NotificationService;
import medireach_backend.repository.DonationRepository;

@Service
public class VerifierService {

    private final DonationRepository donationRepository;

    private final NotificationService notificationService;

    public VerifierService(
            DonationRepository donationRepository,
            NotificationService notificationService) {

        this.donationRepository = donationRepository;
        this.notificationService = notificationService;
    }

    // =====================================================
    // GET PENDING DONATIONS
    // =====================================================

    public List<Donation> getPendingDonations() {

        return donationRepository.findByStatus(
                "PENDING_VERIFICATION"
        );
    }

    // =====================================================
    // GET DONATION BY ID
    // =====================================================

    public Donation getDonationById(Long id) {

        return donationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Donation not found"
                        )
                );
    }

    // =====================================================
    // APPROVE DONATION
    // =====================================================

    public Donation approveDonation(
            Long id,
            Long verifierId,
            String note) {

        Donation donation =
                getDonationById(id);

        // -------------------------------------------------
        // Check donation is still pending
        // -------------------------------------------------

        if (!"PENDING_VERIFICATION".equals(
                donation.getStatus())) {

            throw new RuntimeException(
                    "Donation has already been reviewed"
            );
        }

        // -------------------------------------------------
        // Check expiry date
        // -------------------------------------------------

        if (donation.getExpiryDate() == null) {

            throw new RuntimeException(
                    "Expiry date is required before approval"
            );
        }

        // -------------------------------------------------
        // Prevent expired medicine
        // -------------------------------------------------

        if (donation.getExpiryDate()
                .isBefore(LocalDate.now())) {

            throw new RuntimeException(
                    "Cannot approve an expired medicine"
            );
        }

        // -------------------------------------------------
        // Approve donation
        // -------------------------------------------------

        donation.setStatus("APPROVED");

        donation.setVerificationNote(note);

        donation.setVerifiedById(
                verifierId
        );

        donation.setReviewedAt(
                LocalDateTime.now()
        );

        // -------------------------------------------------
        // Save donation
        // -------------------------------------------------

        Donation savedDonation =
                donationRepository.save(
                        donation
                );

        // -------------------------------------------------
        // SEND NOTIFICATION TO DONOR
        // -------------------------------------------------

        notificationService.notifyDonationApproved(
                donation.getDonorId(),
                donation.getId(),
                donation.getMedicineName()
        );

        return savedDonation;
    }

    // =====================================================
    // REJECT DONATION
    // =====================================================

    public Donation rejectDonation(
            Long id,
            Long verifierId,
            String reason) {

        // -------------------------------------------------
        // Rejection reason mandatory
        // -------------------------------------------------

        if (reason == null
                || reason.isBlank()) {

            throw new RuntimeException(
                    "Rejection reason is required"
            );
        }

        Donation donation =
                getDonationById(id);

        // -------------------------------------------------
        // Check donation is still pending
        // -------------------------------------------------

        if (!"PENDING_VERIFICATION".equals(
                donation.getStatus())) {

            throw new RuntimeException(
                    "Donation has already been reviewed"
            );
        }

        // -------------------------------------------------
        // Reject donation
        // -------------------------------------------------

        donation.setStatus("REJECTED");

        donation.setVerificationNote(
                reason
        );

        donation.setVerifiedById(
                verifierId
        );

        donation.setReviewedAt(
                LocalDateTime.now()
        );

        // -------------------------------------------------
        // Save donation
        // -------------------------------------------------

        Donation savedDonation =
                donationRepository.save(
                        donation
                );

        // -------------------------------------------------
        // SEND NOTIFICATION TO DONOR
        // -------------------------------------------------

        notificationService.notifyDonationRejected(
                donation.getDonorId(),
                donation.getId(),
                donation.getMedicineName(),
                reason
        );

        return savedDonation;
    }

    // =====================================================
    // GET REVIEWED DONATIONS
    // =====================================================

    public ReviewedDonationsResponse
            getReviewedDonations(
                    Long verifierId) {

        List<Donation> reviewed =
                donationRepository
                        .findByVerifiedByIdOrderByReviewedAtDesc(
                                verifierId
                        );

        long approvedCount = 0;

        long rejectedCount = 0;

        for (Donation donation :
                reviewed) {

            if ("APPROVED".equals(
                    donation.getStatus())) {

                approvedCount++;

            } else if ("REJECTED".equals(
                    donation.getStatus())) {

                rejectedCount++;
            }
        }

        return new ReviewedDonationsResponse(
                reviewed,
                approvedCount,
                rejectedCount
        );
    }

    // =====================================================
    // GET DONATION FOR REVIEW
    // WITH DONOR TRUST HISTORY
    // =====================================================

    public DonationReviewResponse
            getDonationForReview(Long id) {

        Donation donation =
                getDonationById(id);

        long verifiedCount =
                donationRepository
                        .countByDonorIdAndStatus(
                                donation.getDonorId(),
                                "APPROVED"
                        );

        long rejectedCount =
                donationRepository
                        .countByDonorIdAndStatus(
                                donation.getDonorId(),
                                "REJECTED"
                        );

        return new DonationReviewResponse(
                donation,
                verifiedCount,
                rejectedCount
        );
    }

    // =====================================================
    // VERIFIER DASHBOARD STATS
    // =====================================================

    public VerifierDashboardResponse
            getDashboardStats(Long verifierId) {

        long pendingCount =
                donationRepository.countByStatus(
                        "PENDING_VERIFICATION"
                );

        LocalDate today =
                LocalDate.now();

        LocalDateTime startOfToday =
                LocalDateTime.of(
                        today,
                        LocalTime.MIN
                );

        LocalDateTime endOfToday =
                LocalDateTime.of(
                        today,
                        LocalTime.MAX
                );

        long approvedToday =
                donationRepository
                        .countByVerifiedByIdAndStatusAndReviewedAtBetween(
                                verifierId,
                                "APPROVED",
                                startOfToday,
                                endOfToday
                        );

        long rejectedToday =
                donationRepository
                        .countByVerifiedByIdAndStatusAndReviewedAtBetween(
                                verifierId,
                                "REJECTED",
                                startOfToday,
                                endOfToday
                        );

        long totalReviewed =
                donationRepository
                        .countByVerifiedById(
                                verifierId
                        );

        double avgReviewTimeMinutes =
                calculateAvgReviewTimeMinutes(
                        verifierId
                );

        return new VerifierDashboardResponse(
                pendingCount,
                approvedToday,
                rejectedToday,
                totalReviewed,
                avgReviewTimeMinutes
        );
    }

    // =====================================================
    // CALCULATE AVERAGE REVIEW TIME
    // =====================================================

    private double calculateAvgReviewTimeMinutes(
            Long verifierId) {

        List<Donation> reviewedByVerifier =
                donationRepository
                        .findByVerifiedById(
                                verifierId
                        );

        if (reviewedByVerifier.isEmpty()) {

            return 0.0;
        }

        double totalMinutes = 0.0;

        int counted = 0;

        for (Donation donation :
                reviewedByVerifier) {

            if (donation.getCreatedAt() == null
                    || donation.getReviewedAt() == null) {

                continue;
            }

            double minutes =
                    Duration.between(
                            donation.getCreatedAt(),
                            donation.getReviewedAt()
                    )
                    .toSeconds() / 60.0;

            totalMinutes += minutes;

            counted++;
        }

        if (counted == 0) {

            return 0.0;
        }

        return totalMinutes / counted;
    }
}