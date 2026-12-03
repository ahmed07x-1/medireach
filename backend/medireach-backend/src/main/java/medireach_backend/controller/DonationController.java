package medireach_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import medireach_backend.entity.Donation;
import medireach_backend.service.DonationService;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    // =====================================================
    // CREATE DONATION
    // =====================================================

    @PostMapping
    public ResponseEntity<Donation> createDonation(
            @RequestBody Donation donation,
            @RequestParam Long donorId) // reads the parameter
            {

        Donation savedDonation =
                donationService.createDonation(
                        donation,
                        donorId
                );

        return ResponseEntity.ok(savedDonation);
    }

    // =====================================================
    // GET DONOR'S DONATIONS
    // =====================================================

    @GetMapping("/donor/{donorId}")
    public ResponseEntity<List<Donation>> getDonorDonations(
            @PathVariable Long donorId) {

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
            @PathVariable Long id) {

        return ResponseEntity.ok(
                donationService.getDonationById(id)
        );
    }
}