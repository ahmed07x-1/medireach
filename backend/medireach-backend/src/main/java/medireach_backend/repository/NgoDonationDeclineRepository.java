package medireach_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.NgoDonationDecline;

public interface NgoDonationDeclineRepository
        extends JpaRepository<NgoDonationDecline, Long> {

    boolean existsByNgoIdAndDonationId(
            Long ngoId,
            Long donationId
    );

    List<NgoDonationDecline> findByNgoId(
            Long ngoId
    );
}