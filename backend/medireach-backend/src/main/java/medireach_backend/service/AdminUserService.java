package medireach_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import medireach_backend.dto.AdminUserResponse;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;

@Service
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserService(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    // =====================================================
    // GET ALL USERS
    // =====================================================

    public List<AdminUserResponse> getAllUsers() {

        return userRepository
                .findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // =====================================================
    // UPDATE USER STATUS
    // =====================================================

    public AdminUserResponse updateUserStatus(
            Long id,
            String status) {

        User user = userRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );

        if (status == null || status.isBlank()) {

            throw new RuntimeException(
                    "Status is required"
            );
        }

        String updatedStatus =
                status.trim().toUpperCase();

        if (!updatedStatus.equals("ACTIVE")
                && !updatedStatus.equals("INACTIVE")
                && !updatedStatus.equals("PENDING")
                && !updatedStatus.equals("REJECTED")) {

            throw new RuntimeException(
                    "Invalid user status"
            );
        }

        user.setStatus(updatedStatus);

        User updatedUser =
                userRepository.save(user);

        return convertToResponse(updatedUser);
    }

    // =====================================================
    // CONVERT USER → DTO
    // =====================================================

    private AdminUserResponse convertToResponse(
            User user) {

        return new AdminUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt() != null
                    ? user.getCreatedAt().toString()
                    : null
                    );
    }
}