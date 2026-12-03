package medireach_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import medireach_backend.dto.AdminDashboardResponse;
import medireach_backend.dto.AdminNgoResponse;
import medireach_backend.dto.AdminUserResponse;
import medireach_backend.dto.RegisterResponse;
import medireach_backend.entity.User;
import medireach_backend.service.AdminDashboardService;
import medireach_backend.service.AuthService;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;
    private final AdminDashboardService adminDashboardService;
    private final UserRepository userRepository;

    public AdminController(
            AuthService authService,
            AdminDashboardService adminDashboardService,
            UserRepository userRepository) {

        this.authService = authService;
        this.adminDashboardService = adminDashboardService;
        this.userRepository = userRepository;
    }

    // =====================================================
    // CHECK ADMIN ACCESS FROM DATABASE
    // =====================================================

    private void requireAdmin(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new RuntimeException(
                    "Authentication required"
            );
        }

        User user =
                userRepository.findByEmail(
                        authentication.getName()
                );

        if (user == null) {

            throw new RuntimeException(
                    "User account not found"
            );
        }

        if (!"ADMIN".equalsIgnoreCase(
                user.getRole())) {

            throw new RuntimeException(
                    "You do not have admin access."
            );
        }

        if ("INACTIVE".equalsIgnoreCase(
                user.getStatus())) {

            throw new RuntimeException(
                    "Your admin account is inactive."
            );
        }
    }

    // =====================================================
    // ADMIN DASHBOARD
    // =====================================================

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    adminDashboardService
                            .getDashboard(authentication)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // ADMIN PROFILE
    // =====================================================

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            User admin =
                    userRepository.findByEmail(
                            authentication.getName()
                    );

            return ResponseEntity.ok(toProfile(admin));

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestBody java.util.Map<String, String> request,
            Authentication authentication) {

        try {

            requireAdmin(authentication);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(java.util.Map.of("message", e.getMessage()));
        }

        String name = request.get("name");

        if (name == null || name.isBlank() || name.trim().length() > 100) {

            return ResponseEntity
                    .badRequest()
                    .body(java.util.Map.of(
                            "message",
                            "Name is required (maximum 100 characters)"
                    ));
        }

        User admin =
                userRepository.findByEmail(
                        authentication.getName()
                );

        admin.setName(name.trim());

        return ResponseEntity.ok(toProfile(userRepository.save(admin)));
    }

    private java.util.Map<String, String> toProfile(User admin) {

        return java.util.Map.of(
                "name", admin.getName(),
                "email", admin.getEmail()
        );
    }

    // =====================================================
    // GET ALL USERS
    // =====================================================

    @GetMapping("/users")
    public ResponseEntity<?> getUsers(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            List<AdminUserResponse> users =
                    adminDashboardService
                            .getAllUsers();

            return ResponseEntity.ok(users);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // UPDATE USER STATUS
    // =====================================================

    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body,
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            String status =
                    body.get("status");

            AdminUserResponse updatedUser =
                    adminDashboardService
                            .updateUserStatus(
                                    id,
                                    status
                            );

            return ResponseEntity.ok(
                    updatedUser
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // CREATE VERIFIER
    // =====================================================

    @PostMapping("/create-verifier")
    public ResponseEntity<?> createVerifier(
            @RequestBody User user,
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.createVerifier(user)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // PENDING NGOS
    // =====================================================

    @GetMapping("/ngos/pending")
    public ResponseEntity<?> getPendingNgos(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.getPendingNgos()
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // APPROVED NGOS
    // =====================================================

    @GetMapping("/ngos/approved")
    public ResponseEntity<?> getApprovedNgos(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.getApprovedNgos()
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // REJECTED NGOS
    // =====================================================

    @GetMapping("/ngos/rejected")
    public ResponseEntity<?> getRejectedNgos(
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.getRejectedNgos()
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // APPROVE NGO
    // =====================================================

    @PutMapping("/ngo/{id}/approve")
    public ResponseEntity<?> approveNgo(
            @PathVariable Long id,
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.approveNgo(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =====================================================
    // REJECT NGO
    // =====================================================

    @PutMapping("/ngo/{id}/reject")
    public ResponseEntity<?> rejectNgo(
            @PathVariable Long id,
            Authentication authentication) {

        try {

            requireAdmin(authentication);

            return ResponseEntity.ok(
                    authService.rejectNgo(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }
}