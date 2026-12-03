package medireach_backend.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import medireach_backend.dto.NgoProfileResponse;
import medireach_backend.dto.NgoProfileUpdateRequest;
import medireach_backend.entity.Donation;
import medireach_backend.entity.NgoDonationDecline;
import medireach_backend.entity.NgoProfile;
import medireach_backend.entity.Requirement;
import medireach_backend.entity.User;
import medireach_backend.notification.NotificationService;
import medireach_backend.repository.DonationRepository;
import medireach_backend.repository.NgoDonationDeclineRepository;
import medireach_backend.repository.NgoProfileRepository;
import medireach_backend.repository.RequirementRepository;
import medireach_backend.repository.UserRepository;

@Service
public class NgoService {

    private final DonationRepository donationRepository;
    private final RequirementRepository requirementRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final NgoDonationDeclineRepository declineRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public NgoService(
            DonationRepository donationRepository,
            RequirementRepository requirementRepository,
            NgoProfileRepository ngoProfileRepository,
            NgoDonationDeclineRepository declineRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.donationRepository = donationRepository;
        this.requirementRepository = requirementRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.declineRepository = declineRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =====================================================
    // AVAILABLE DONATIONS
    // =====================================================

    public List<Donation> getAvailableDonations(Long ngoId) {

        List<Donation> approvedDonations =
                donationRepository.findByStatusAndNgoIdIsNull(
                        "APPROVED"
                );

        List<NgoDonationDecline> declines =
                declineRepository.findByNgoId(ngoId);

        Set<Long> declinedDonationIds =
                declines.stream()
                        .map(NgoDonationDecline::getDonationId)
                        .collect(
                                Collectors.toCollection(
                                        HashSet::new
                                )
                        );

        return approvedDonations.stream()
                .filter(
                        donation ->
                                !declinedDonationIds.contains(
                                        donation.getId()
                                )
                )
                .toList();
    }

    // =====================================================
    // GET DONATION
    // =====================================================

    public Donation getDonationById(Long id) {

        return donationRepository
                .findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Donation not found"
                        )
                );
    }

    // =====================================================
    // ACCEPT
    // =====================================================

    @Transactional
    public Donation acceptDonation(
            Long id,
            Long ngoId) {

        Donation donation =
                getDonationById(id);

        if (!"APPROVED".equals(
                donation.getStatus())) {

            throw new RuntimeException(
                    "Only approved donations can be accepted"
            );
        }

        if (donation.getNgoId() != null) {

            throw new RuntimeException(
                    "This donation has already been claimed by another NGO"
            );
        }

        donation.setNgoId(ngoId);
        donation.setStatus("ACCEPTED");
        donation.setAcceptedAt(
                LocalDateTime.now()
        );

        Donation saved =
                donationRepository.save(donation);

        String ngoName =
                ngoProfileRepository
                        .findByUserId(ngoId)
                        .map(
                                NgoProfile::getOrganizationName
                        )
                        .filter(
                                name ->
                                        name != null &&
                                        !name.isBlank()
                        )
                        .orElse("your NGO/Clinic");

        notificationService.notifyNgoAccepted(
                donation.getDonorId(),
                donation.getId(),
                donation.getMedicineName(),
                ngoName
        );

        return saved;
    }

    // =====================================================
    // DECLINE
    // =====================================================

    @Transactional
    public Donation rejectDonation(
            Long id,
            Long ngoId,
            String reason) {

        Donation donation =
                getDonationById(id);

        if (!"APPROVED".equals(
                donation.getStatus())
                || donation.getNgoId() != null) {

            throw new RuntimeException(
                    "This donation is no longer available"
            );
        }

        boolean alreadyDeclined =
                declineRepository
                        .existsByNgoIdAndDonationId(
                                ngoId,
                                id
                        );

        if (!alreadyDeclined) {

            NgoDonationDecline decline =
                    new NgoDonationDecline();

            decline.setNgoId(ngoId);
            decline.setDonationId(id);

            decline.setReason(
                    reason == null ||
                    reason.isBlank()
                            ? "NGO declined this donation"
                            : reason.trim()
            );

            decline.setCreatedAt(
                    LocalDateTime.now()
            );

            declineRepository.save(decline);
        }

        return donation;
    }

    // =====================================================
    // MY DONATIONS
    // =====================================================

    public List<Donation> getMyDonations(
            Long ngoId) {

        return donationRepository
                .findByNgoIdOrderByAcceptedAtDesc(
                        ngoId
                );
    }

    // =====================================================
    // COLLECT
    // =====================================================

    @Transactional
    public Donation collectDonation(
            Long id,
            Long ngoId) {

        Donation donation =
                getDonationById(id);

        assertOwnedByNgo(
                donation,
                ngoId
        );

        if (!"ACCEPTED".equals(
                donation.getStatus())) {

            throw new RuntimeException(
                    "Only accepted donations can be marked as collected"
            );
        }

        donation.setStatus("COLLECTED");

        donation.setCollectedAt(
                LocalDateTime.now()
        );

        Donation saved =
                donationRepository.save(donation);

        notificationService.notifyDonationCollected(
                donation.getDonorId(),
                donation.getId(),
                donation.getMedicineName()
        );

        return saved;
    }

    // =====================================================
    // DISTRIBUTE
    // =====================================================

    @Transactional
    public Donation distributeDonation(
            Long id,
            Long ngoId) {

        Donation donation =
                getDonationById(id);

        assertOwnedByNgo(
                donation,
                ngoId
        );

        if (!"COLLECTED".equals(
                donation.getStatus())) {

            throw new RuntimeException(
                    "Only collected donations can be marked as distributed"
            );
        }

        donation.setStatus("DISTRIBUTED");

        donation.setDistributedAt(
                LocalDateTime.now()
        );

        Donation saved =
                donationRepository.save(donation);

        notificationService.notifyDonationDistributed(
                donation.getDonorId(),
                donation.getId(),
                donation.getMedicineName()
        );

        return saved;
    }

    // =====================================================
    // OWNERSHIP CHECK
    // =====================================================

    private void assertOwnedByNgo(
            Donation donation,
            Long ngoId) {

        if (donation.getNgoId() == null
                || !donation.getNgoId().equals(
                        ngoId)) {

            throw new RuntimeException(
                    "This donation does not belong to your organization"
            );
        }
    }

    // =====================================================
    // REQUIREMENTS
    // =====================================================

    public List<Requirement> getRequirements(
            Long ngoId) {

        return requirementRepository
                .findByNgoIdOrderByCreatedAtDesc(
                        ngoId
                );
    }

    // =====================================================
    // CREATE REQUIREMENT
    // =====================================================

    @Transactional
    public Requirement createRequirement(
            Long ngoId,
            String medicineName,
            String category,
            Integer quantity,
            String priority,
            String notes) {

        validateRequirement(
                medicineName,
                category,
                quantity,
                priority
        );

        Requirement requirement =
                new Requirement();

        requirement.setNgoId(ngoId);

        requirement.setMedicineName(
                medicineName.trim()
        );

        requirement.setCategory(
                category.trim()
        );

        requirement.setQuantity(quantity);

        requirement.setPriority(
                priority.toUpperCase()
        );

        requirement.setNotes(
                notes == null
                        ? null
                        : notes.trim()
        );

        requirement.setStatus("ACTIVE");

        LocalDateTime now =
                LocalDateTime.now();

        requirement.setCreatedAt(now);
        requirement.setUpdatedAt(now);

        return requirementRepository.save(
                requirement
        );
    }

    // =====================================================
    // UPDATE REQUIREMENT
    // =====================================================

    @Transactional
    public Requirement updateRequirement(
            Long id,
            Long ngoId,
            String medicineName,
            String category,
            Integer quantity,
            String priority,
            String notes,
            String status) {

        Requirement requirement =
                requirementRepository
                        .findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Requirement not found"
                                )
                        );

        if (!ngoId.equals(
                requirement.getNgoId())) {

            throw new RuntimeException(
                    "This requirement does not belong to your organization"
            );
        }

        if (medicineName != null
                && !medicineName.isBlank()) {

            requirement.setMedicineName(
                    medicineName.trim()
            );
        }

        if (category != null
                && !category.isBlank()) {

            requirement.setCategory(
                    category.trim()
            );
        }

        if (quantity != null) {

            if (quantity <= 0) {

                throw new RuntimeException(
                        "Quantity must be greater than zero"
                );
            }

            requirement.setQuantity(quantity);
        }

        if (priority != null
                && !priority.isBlank()) {

            String normalized =
                    priority.toUpperCase();

            if (!Set.of(
                    "HIGH",
                    "MEDIUM",
                    "LOW"
            ).contains(normalized)) {

                throw new RuntimeException(
                        "Priority must be HIGH, MEDIUM or LOW"
                );
            }

            requirement.setPriority(
                    normalized
            );
        }

        if (notes != null) {

            requirement.setNotes(
                    notes.trim()
            );
        }

        if (status != null
                && !status.isBlank()) {

            String normalized =
                    status.toUpperCase();

            if (!Set.of(
                    "ACTIVE",
                    "PAUSED"
            ).contains(normalized)) {

                throw new RuntimeException(
                        "Status must be ACTIVE or PAUSED"
                );
            }

            requirement.setStatus(
                    normalized
            );
        }

        requirement.setUpdatedAt(
                LocalDateTime.now()
        );

        return requirementRepository.save(
                requirement
        );
    }

    // =====================================================
    // REQUIREMENT VALIDATION
    // =====================================================

    private void validateRequirement(
            String medicineName,
            String category,
            Integer quantity,
            String priority) {

        if (medicineName == null
                || medicineName.isBlank()) {

            throw new RuntimeException(
                    "Medicine name is required"
            );
        }

        if (category == null
                || category.isBlank()) {

            throw new RuntimeException(
                    "Category is required"
            );
        }

        if (quantity == null
                || quantity <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }

        if (priority == null
                || !Set.of(
                        "HIGH",
                        "MEDIUM",
                        "LOW"
                ).contains(
                        priority.toUpperCase()
                )) {

            throw new RuntimeException(
                    "Priority must be HIGH, MEDIUM or LOW"
            );
        }
    }

    // =====================================================
    // PROFILE
    // =====================================================

    public NgoProfileResponse getProfile(
            Long userId) {

        User user =
                getNgoUser(userId);

        NgoProfile profile =
                ngoProfileRepository
                        .findByUserId(userId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "NGO/Clinic profile not found"
                                )
                        );

        return toProfileResponse(
                user,
                profile
        );
    }

    // =====================================================
    // UPDATE PROFILE
    // =====================================================

    @Transactional
    public NgoProfileResponse updateProfile(
            Long userId,
            NgoProfileUpdateRequest request) {

        User user =
                getNgoUser(userId);

        NgoProfile profile =
                ngoProfileRepository
                        .findByUserId(userId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "NGO/Clinic profile not found"
                                )
                        );

        if (request.getName() != null
                && !request.getName().isBlank()) {

            user.setName(
                    request.getName().trim()
            );

            userRepository.save(user);
        }

        if (request.getPhone() != null) {

            profile.setPhone(
                    request.getPhone().trim()
            );
        }

        if (request.getOrganizationName() != null) {

            profile.setOrganizationName(
                    request.getOrganizationName().trim()
            );
        }

        if (request.getRegistrationNumber() != null) {

            profile.setRegistrationNumber(
                    request.getRegistrationNumber().trim()
            );
        }

        if (request.getOrganizationType() != null) {

            profile.setOrganizationType(
                    request.getOrganizationType().trim()
            );
        }

        if (request.getLocation() != null) {

            profile.setLocation(
                    request.getLocation().trim()
            );
        }

        ngoProfileRepository.save(profile);

        return toProfileResponse(
                user,
                profile
        );
    }

    // =====================================================
    // GET NGO USER
    // =====================================================

    private User getNgoUser(
            Long userId) {

        User user =
                userRepository
                        .findById(userId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Logged-in NGO/Clinic not found"
                                )
                        );

        if (!"NGO_CLINIC".equalsIgnoreCase(
                user.getRole())) {

            throw new RuntimeException(
                    "User does not have NGO/Clinic access"
            );
        }

        return user;
    }

    // =====================================================
    // PROFILE RESPONSE
    // =====================================================

    private NgoProfileResponse toProfileResponse(
            User user,
            NgoProfile profile) {

        NgoProfileResponse response =
                new NgoProfileResponse();

        response.setUserId(
                user.getId()
        );

        response.setName(
                user.getName()
        );

        response.setEmail(
                user.getEmail()
        );

        response.setPhone(
                profile.getPhone()
        );

        response.setOrganizationName(
                profile.getOrganizationName()
        );

        response.setRegistrationNumber(
                profile.getRegistrationNumber()
        );

        response.setOrganizationType(
                profile.getOrganizationType()
        );

        response.setLocation(
                profile.getLocation()
        );

        response.setVerificationDocument(
                profile.getVerificationDocument()
        );

        return response;
    }

    // =====================================================
    // GET USER ID BY EMAIL
    // =====================================================

    public Long getUserIdByEmail(String email) {

        User user =
                userRepository.findByEmail(email);

        if (user == null) {

            throw new RuntimeException(
                    "User not found"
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
}