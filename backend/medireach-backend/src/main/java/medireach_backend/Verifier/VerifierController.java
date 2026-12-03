package medireach_backend.Verifier;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import medireach_backend.entity.Donation;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/verifier")
public class VerifierController {

    private final VerifierService verifierService;

    private final UserRepository userRepository;


    public VerifierController(
            VerifierService verifierService,
            UserRepository userRepository) {

        this.verifierService = verifierService;

        this.userRepository = userRepository;
    }


    // =====================================================
    // TEST VERIFIER ACCESS
    // =====================================================

    @GetMapping("/test")
    public String verifierTest() {

        return "Verifier access successful!";
    }


    // =====================================================
    // GET PENDING DONATIONS
    // =====================================================

    @GetMapping("/donations/pending")
    public ResponseEntity<List<Donation>>
            getPendingDonations() {

        return ResponseEntity.ok(
                verifierService.getPendingDonations()
        );
    }


    // =====================================================
    // GET DONATION FOR REVIEW
    // WITH DONOR TRUST HISTORY
    // =====================================================

    @GetMapping("/donation/{id}")
    public ResponseEntity<DonationReviewResponse>
            getDonationById(
                    @PathVariable Long id) {

        return ResponseEntity.ok(
                verifierService.getDonationForReview(id)
        );
    }


    // =====================================================
    // APPROVE DONATION
    // =====================================================

    @PutMapping("/donation/{id}/approve")
    public ResponseEntity<Donation>
            approveDonation(
                    @PathVariable Long id,
                    @RequestBody(
                            required = false
                    )
                    VerificationRequest request) {


        String note =
                request != null
                        ? request.getNote()
                        : null;


        return ResponseEntity.ok(
                verifierService.approveDonation(
                        id,
                        currentVerifierId(),
                        note
                )
        );
    }


    // =====================================================
    // REJECT DONATION
    // =====================================================

    @PutMapping("/donation/{id}/reject")
    public ResponseEntity<Donation>
            rejectDonation(
                    @PathVariable Long id,
                    @RequestBody
                    VerificationRequest request) {


        return ResponseEntity.ok(
                verifierService.rejectDonation(
                        id,
                        currentVerifierId(),
                        request.getNote()
                )
        );
    }


    // =====================================================
    // GET REVIEWED DONATIONS
    // FOR CURRENT VERIFIER
    // =====================================================

    @GetMapping("/donations/reviewed")
    public ResponseEntity<ReviewedDonationsResponse>
            getReviewedDonations() {


        return ResponseEntity.ok(
                verifierService.getReviewedDonations(
                        currentVerifierId()
                )
        );
    }


    // =====================================================
    // GET VERIFIER DASHBOARD
    // =====================================================

    @GetMapping("/dashboard")
    public ResponseEntity<VerifierDashboardResponse>
            getDashboardStats() {


        return ResponseEntity.ok(
                verifierService.getDashboardStats(
                        currentVerifierId()
                )
        );
    }


    // =====================================================
    // GET LOGGED-IN VERIFIER
    // FROM JWT
    // =====================================================

    private Long currentVerifierId() {


        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();


        User verifier =
                userRepository.findByEmail(email);


        if (verifier == null) {

            throw new RuntimeException(
                    "Logged-in verifier not found"
            );
        }


        return verifier.getId();
    }
}