package medireach_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import medireach_backend.dto.NgoProfileResponse;
import medireach_backend.dto.NgoProfileUpdateRequest;
import medireach_backend.dto.RequirementRequest;
import medireach_backend.entity.Donation;
import medireach_backend.entity.Requirement;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;
import medireach_backend.service.NgoService;

@RestController
@RequestMapping("/api/ngo")
// @CrossOrigin(origins = "http://localhost:5173")
public class NgoController {

    private final NgoService ngoService;
    private final UserRepository userRepository;

    public NgoController(
            NgoService ngoService,
            UserRepository userRepository) {

        this.ngoService = ngoService;
        this.userRepository = userRepository;
    }

    // =========================================================
    // TEST
    // =========================================================

    @GetMapping("/test")
    public ResponseEntity<String> test() {

        return ResponseEntity.ok(
                "NGO API is working"
        );
    }

    // =========================================================
    // PROFILE
    // =========================================================

    @GetMapping("/profile")
    public ResponseEntity<NgoProfileResponse> getProfile() {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.getProfile(ngoId)
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<NgoProfileResponse> updateProfile(
            @RequestBody NgoProfileUpdateRequest request) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.updateProfile(
                        ngoId,
                        request
                )
        );
    }

    // =========================================================
    // AVAILABLE DONATIONS
    // =========================================================

    @GetMapping("/donations")
    public ResponseEntity<List<Donation>> getAvailableDonations() {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.getAvailableDonations(ngoId)
        );
    }

    // =========================================================
    // SINGLE DONATION
    // =========================================================

    @GetMapping("/donations/{id}")
    public ResponseEntity<Donation> getDonation(
            @PathVariable Long id) {

        Long ngoId = currentNgoId();
        Donation donation = ngoService.getDonationById(id);

        boolean available =
                "APPROVED".equals(donation.getStatus())
                && donation.getNgoId() == null;

        if (!available && !ngoId.equals(donation.getNgoId())) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(donation);
    }

    // =========================================================
    // ACCEPT DONATION
    // =========================================================

    @PutMapping("/donations/{id}/accept")
    public ResponseEntity<Donation> acceptDonation(
            @PathVariable Long id) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.acceptDonation(
                        id,
                        ngoId
                )
        );
    }

    // =========================================================
    // REJECT / DECLINE DONATION
    // =========================================================

    @PutMapping("/donations/{id}/reject")
    public ResponseEntity<Donation> rejectDonation(
            @PathVariable Long id,
            @RequestBody(required = false) DeclineRequest request) {

        Long ngoId = currentNgoId();

        String reason = null;

        if (request != null) {
            reason = request.getReason();
        }

        return ResponseEntity.ok(
                ngoService.rejectDonation(
                        id,
                        ngoId,
                        reason
                )
        );
    }

    // =========================================================
    // COLLECT DONATION
    // =========================================================

    @PutMapping("/donations/{id}/collect")
    public ResponseEntity<Donation> collectDonation(
            @PathVariable Long id) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.collectDonation(
                        id,
                        ngoId
                )
        );
    }

    // =========================================================
    // DISTRIBUTE DONATION
    // =========================================================

    @PutMapping("/donations/{id}/distribute")
    public ResponseEntity<Donation> distributeDonation(
            @PathVariable Long id) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.distributeDonation(
                        id,
                        ngoId
                )
        );
    }

    // =========================================================
    // MY DONATIONS
    // =========================================================

    @GetMapping("/my-donations")
    public ResponseEntity<List<Donation>> getMyDonations() {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.getMyDonations(ngoId)
        );
    }

    // =========================================================
    // REQUIREMENTS
    // =========================================================

    @GetMapping("/requirements")
    public ResponseEntity<List<Requirement>> getRequirements() {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.getRequirements(ngoId)
        );
    }

    // =========================================================
    // CREATE REQUIREMENT
    // =========================================================

    @PostMapping("/requirements")
    public ResponseEntity<Requirement> createRequirement(
            @RequestBody RequirementRequest request) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.createRequirement(
                        ngoId,
                        request.getMedicineName(),
                        request.getCategory(),
                        request.getQuantity(),
                        request.getPriority(),
                        request.getNotes()
                )
        );
    }

    // =========================================================
    // UPDATE REQUIREMENT
    // =========================================================

    @PutMapping("/requirements/{id}")
    public ResponseEntity<Requirement> updateRequirement(
            @PathVariable Long id,
            @RequestBody RequirementRequest request) {

        Long ngoId = currentNgoId();

        return ResponseEntity.ok(
                ngoService.updateRequirement(
                        id,
                        ngoId,
                        request.getMedicineName(),
                        request.getCategory(),
                        request.getQuantity(),
                        request.getPriority(),
                        request.getNotes(),
                        request.getStatus()
                )
        );
    }

    // =========================================================
    // CURRENT LOGGED-IN NGO
    // =========================================================

    private Long currentNgoId() {

        var authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new RuntimeException(
                    "User is not authenticated"
            );
        }

        String email = authentication.getName();

        User user =
                userRepository.findByEmail(email);

        if (user == null) {

            throw new RuntimeException(
                    "Logged-in user not found"
            );
        }

        if (!"NGO_CLINIC".equalsIgnoreCase(
                user.getRole())) {

            throw new RuntimeException(
                    "User does not have NGO/Clinic access"
            );
        }

        return user.getId();
    }

    // =========================================================
    // DECLINE REQUEST
    // =========================================================

    public static class DeclineRequest {

        private String reason;

        public DeclineRequest() {
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }
}