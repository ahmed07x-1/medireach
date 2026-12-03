package medireach_backend.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import medireach_backend.dto.AdminDashboardNgoResponse;
import medireach_backend.dto.AdminDashboardResponse;
import medireach_backend.dto.AdminUserResponse;
import medireach_backend.entity.NgoProfile;
import medireach_backend.entity.User;
import medireach_backend.repository.DonationRepository;
import medireach_backend.repository.NgoProfileRepository;
import medireach_backend.repository.UserRepository;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final NgoProfileRepository ngoProfileRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            DonationRepository donationRepository,
            NgoProfileRepository ngoProfileRepository) {

        this.userRepository = userRepository;
        this.donationRepository = donationRepository;
        this.ngoProfileRepository = ngoProfileRepository;
    }

    // =====================================================
    // ADMIN DASHBOARD
    // =====================================================

    public AdminDashboardResponse getDashboard(
            Authentication authentication) {

        User admin = userRepository.findByEmail(
                authentication.getName()
        );

        String adminName =
                admin != null
                        ? admin.getName()
                        : "Admin";

        List<AdminDashboardNgoResponse> pendingNgos =
                userRepository
                        .findByRoleAndStatus(
                                "NGO_CLINIC",
                                "PENDING"
                        )
                        .stream()
                        .map(this::toPendingNgoResponse)
                        .toList();

        return new AdminDashboardResponse(
                adminName,

                // Total users from database
                userRepository.count(),

                // Active NGOs from database
                userRepository.countByRoleAndStatus(
                        "NGO_CLINIC",
                        "ACTIVE"
                ),

                // Pending NGO approvals
                userRepository.countByRoleAndStatus(
                        "NGO_CLINIC",
                        "PENDING"
                ),

                // Total donations
                donationRepository.count(),

                // Distributed quantity
                donationRepository.sumQuantityByStatus(
                        "DISTRIBUTED"
                ),

                // Pending verification
                donationRepository.countByStatus(
                        "PENDING_VERIFICATION"
                ),

                pendingNgos
        );
    }

    // =====================================================
    // GET ALL USERS
    // =====================================================

    public List<AdminUserResponse> getAllUsers() {

        return userRepository
                .findAll()
                .stream()
                .map(this::toAdminUserResponse)
                .toList();
    }

    // =====================================================
    // UPDATE USER STATUS
    // =====================================================

    public AdminUserResponse updateUserStatus(
            Long userId,
            String status) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found"
                        )
                );

        if (!"ACTIVE".equals(status)
                && !"INACTIVE".equals(status)) {

            throw new RuntimeException(
                    "Invalid user status"
            );
        }

        // Deactivating an admin can lock everyone out of the admin pages
        if ("ADMIN".equals(user.getRole())
                && "INACTIVE".equals(status)) {

            throw new RuntimeException(
                    "Admin accounts cannot be deactivated"
            );
        }

        user.setStatus(status);

        User updatedUser =
                userRepository.save(user);

        return toAdminUserResponse(updatedUser);
    }

    // =====================================================
    // USER → ADMIN RESPONSE
    // =====================================================

    private AdminUserResponse toAdminUserResponse(
            User user) {

        String createdAt = null;

        if (user.getCreatedAt() != null) {
            createdAt =
                    user.getCreatedAt().toString();
        }

        return new AdminUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                createdAt
        );
    }

    // =====================================================
    // PENDING NGO RESPONSE
    // =====================================================

    private AdminDashboardNgoResponse toPendingNgoResponse(
            User user) {

        String location =
                ngoProfileRepository
                        .findByUserId(user.getId())
                        .map(NgoProfile::getLocation)
                        .orElse(null);

        return new AdminDashboardNgoResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                location,
                user.getStatus()
        );
    }
}