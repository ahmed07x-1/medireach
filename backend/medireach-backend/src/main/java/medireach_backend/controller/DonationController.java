package medireach_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import medireach_backend.entity.Donation;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;
import medireach_backend.service.DonationService;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    private final UserRepository userRepository;

    public DonationController(
            DonationService donationService,
            UserRepository userRepository) {

        this.donationService = donationService;
        this.userRepository = userRepository;
    }

    // =====================================================
    // CREATE DONATION
    // =====================================================

    @PostMapping
    public ResponseEntity<Donation> createDonation(
            @RequestBody Donation donation,
            Authentication authentication) {

        // The donor is the logged-in user, not a value sent by the browser
        Donation savedDonation =
                donationService.createDonation(
                        donation,
                        currentUser(authentication).getId()
                );

        return ResponseEntity.ok(savedDonation);
    }

    // =====================================================
    // GET DONOR'S DONATIONS
    // =====================================================

    @GetMapping("/donor/{donorId}")
    public ResponseEntity<List<Donation>> getDonorDonations(
            @PathVariable Long donorId,
            Authentication authentication) {

        if (!currentUser(authentication).getId().equals(donorId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                donationService.getDonationsByDonor(donorId)
        );
    }

    // =====================================================
    // GET PENDING DONATIONS
    // =====================================================

    @GetMapping("/pending")
    public ResponseEntity<List<Donation>> getPendingDonations() {

        return ResponseEntity.ok(
                donationService.getPendingDonations()
        );
    }

    // =====================================================
    // GET DONATION BY ID
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<Donation> getDonationById(
            @PathVariable Long id,
            Authentication authentication) {

        User user = currentUser(authentication);
        Donation donation = donationService.getDonationById(id);

        boolean allowed =
                "ADMIN".equals(user.getRole())
                || "VERIFIER".equals(user.getRole())
                || user.getId().equals(donation.getDonorId())
                || user.getId().equals(donation.getNgoId());

        if (!allowed) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(donation);
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName());
    }
}