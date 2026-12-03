package medireach_backend.Verifier;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import medireach_backend.entity.Donation;
import medireach_backend.entity.User;
import medireach_backend.repository.DonationRepository;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/verifier")
public class VerifierController {

    private final VerifierService verifierService;

    private final UserRepository userRepository;

    private final DonationRepository donationRepository;


    public VerifierController(
            VerifierService verifierService,
            UserRepository userRepository,
            DonationRepository donationRepository) {

        this.verifierService = verifierService;

        this.userRepository = userRepository;

        this.donationRepository = donationRepository;
    }


    // =====================================================
    // PROFILE OF THE LOGGED-IN VERIFIER
    // =====================================================

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile() {

        User verifier = userRepository
                .findById(currentVerifierId())
                .orElseThrow();

        return ResponseEntity.ok(toProfile(verifier));
    }


    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody Map<String, String> request) {

        User verifier = userRepository
                .findById(currentVerifierId())
                .orElseThrow();

        String name = request.get("name");

        if (name == null || name.isBlank() || name.trim().length() > 100) {
            return ResponseEntity.badRequest().build();
        }

        verifier.setName(name.trim());
        userRepository.save(verifier);

        return ResponseEntity.ok(toProfile(verifier));
    }


    private Map<String, Object> toProfile(User verifier) {

        var reviewed = donationRepository.findAll()
                .stream()
                .filter(d -> verifier.getId().equals(d.getVerifiedById()))
                .toList();

        // An approved donation later moves to ACCEPTED, COLLECTED, etc.
        long rejected = reviewed.stream()
                .filter(d -> "REJECTED".equals(d.getStatus()))
                .count();

        // Time from submission to the verifier's decision
        var turnaround = reviewed.stream()
                .filter(d -> d.getCreatedAt() != null
                        && d.getReviewedAt() != null)
                .mapToLong(d -> Duration
                        .between(d.getCreatedAt(), d.getReviewedAt())
                        .toMinutes())
                .average();

        Map<String, Object> profile = new HashMap<>();
        profile.put("name", verifier.getName());
        profile.put("email", verifier.getEmail());
        profile.put("status", verifier.getStatus());
        profile.put("createdAt", verifier.getCreatedAt());
        profile.put("totalReviewed", reviewed.size());
        profile.put("approved", reviewed.size() - rejected);
        profile.put("rejected", rejected);
        profile.put("averageMinutes",
                turnaround.isPresent() ? turnaround.getAsDouble() : null);
        return profile;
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