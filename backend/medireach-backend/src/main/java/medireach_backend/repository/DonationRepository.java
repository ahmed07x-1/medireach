package medireach_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import medireach_backend.entity.Donation;

public interface DonationRepository
        extends JpaRepository<Donation, Long> {


    // =====================================================
    // DONOR
    // =====================================================

    List<Donation> findByDonorId(Long donorId);


    // =====================================================
    // GENERAL DONATION SEARCH
    // =====================================================

    List<Donation> findByStatus(String status);

    List<Donation> findByCategory(String category);


    // =====================================================
    // VERIFIER - REVIEWED DONATIONS
    // =====================================================

    List<Donation> findByStatusInOrderByReviewedAtDesc(
            List<String> statuses
    );

    List<Donation> findByVerifiedByIdOrderByReviewedAtDesc(
            Long verifierId
    );


    // =====================================================
    // VERIFIER - COUNTS
    // =====================================================

    long countByStatus(String status);

    @Query("select coalesce(sum(d.quantity), 0) from Donation d where d.status = :status")
    long sumQuantityByStatus(@Param("status") String status);

    long countByDonorIdAndStatus(
            Long donorId,
            String status
    );

    long countByVerifiedById(
            Long verifierId
    );

    long countByVerifiedByIdAndStatusAndReviewedAtBetween(
            Long verifierId,
            String status,
            LocalDateTime start,
            LocalDateTime end
    );


    // =====================================================
    // VERIFIER - REVIEW TIME
    // =====================================================

    List<Donation> findByVerifiedById(
            Long verifierId
    );


    // =====================================================
    // NGO - AVAILABLE DONATIONS
    // =====================================================

    /*
     * Returns donations that:
     *
     * 1. Were approved by the verifier
     * 2. Have not yet been accepted by an NGO
     */
    List<Donation> findByStatusAndNgoIdIsNull(
            String status
    );


    // =====================================================
    // NGO - MY ACCEPTED DONATIONS
    // =====================================================

    /*
     * Returns donations accepted by this NGO,
     * newest accepted donation first.
     */
    List<Donation> findByNgoIdOrderByAcceptedAtDesc(
            Long ngoId
    );
}