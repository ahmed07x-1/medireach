package medireach_backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import medireach_backend.entity.Donation;
import medireach_backend.repository.DonationRepository;

@Service
public class DonationService {

    private final DonationRepository donationRepository;

    public DonationService(DonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

    // =====================================================
    // CREATE DONATION
    // =====================================================

    public Donation createDonation(Donation donation, Long donorId) {

        // Validate expiry date
        if (donation.getExpiryDate() == null) {
            throw new RuntimeException(
                    "Expiry date is required"
            );
        }

        if (donation.getExpiryDate().isBefore(LocalDate.now())) {
            throw new RuntimeException(
                    "Medicine is already expired"
            );
        }

        // Validate medicine name
        if (donation.getMedicineName() == null
                || donation.getMedicineName().isBlank()) {

            throw new RuntimeException(
                    "Medicine name is required"
            );
        }

        // Validate quantity
        if (donation.getQuantity() == null
                || donation.getQuantity() <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }

        // These are set by the server, never by the donor's request
        donation.setId(null);
        donation.setNgoId(null);
        donation.setVerifiedById(null);
        donation.setVerificationNote(null);
        donation.setReviewedAt(null);
        donation.setAcceptedAt(null);
        donation.setCollectedAt(null);
        donation.setDistributedAt(null);

        // Set donor
        donation.setDonorId(donorId);

        // Every new donation starts here
        donation.setStatus("PENDING_VERIFICATION");

        // Set creation time
        donation.setCreatedAt(LocalDateTime.now());

        // Save to MySQL
        return donationRepository.save(donation);
    }

    // =====================================================
    // GET DONATIONS BY DONOR
    // =====================================================

    public List<Donation> getDonationsByDonor(Long donorId) {

        return donationRepository.findByDonorId(donorId);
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
}