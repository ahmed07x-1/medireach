package medireach_backend.service;

import java.util.List;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import medireach_backend.dto.AdminNgoResponse;
import medireach_backend.dto.LoginRequest;
import medireach_backend.dto.LoginResponse;
import medireach_backend.dto.RegisterResponse;
import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;
import medireach_backend.security.JwtService;

import medireach_backend.dto.NgoRegisterRequest;
import medireach_backend.entity.NgoProfile;
import medireach_backend.repository.NgoProfileRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NgoProfileRepository ngoProfileRepository;

public AuthService(
        UserRepository userRepository,
        NgoProfileRepository ngoProfileRepository,
        JwtService jwtService) {

    this.userRepository = userRepository;
    this.ngoProfileRepository = ngoProfileRepository;
    this.passwordEncoder = new BCryptPasswordEncoder();
    this.jwtService = jwtService;
}

    // =====================================================
    // REGISTER DONOR / NGO
    // =====================================================

    public RegisterResponse register(User user) {

        // The database assigns these; never accept them from the request
        user.setId(null);
        user.setCreatedAt(null);

        // Check if email already exists
        if (userRepository.findByEmail(user.getEmail()) != null) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        // Get requested role
        String requestedRole = user.getRole();

        // Default role
        if (requestedRole == null || requestedRole.isBlank()) {

            requestedRole = "DONOR";
        }

        // Convert role to uppercase
        requestedRole = requestedRole.toUpperCase();

        // Only DONOR and NGO_CLINIC can register publicly
        if (!requestedRole.equals("DONOR")
                && !requestedRole.equals("NGO_CLINIC")) {

            throw new RuntimeException(
                    "Only DONOR and NGO_CLINIC can register publicly"
            );
        }

        // Set validated role
        user.setRole(requestedRole);

        // Encrypt password
        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        // Set account status
        if (requestedRole.equals("NGO_CLINIC")) {

            // NGO needs admin approval
            user.setStatus("PENDING");

        } else {

            // Donor can use account immediately
            user.setStatus("ACTIVE");
        }

        // Save user
        User savedUser = userRepository.save(user);

        // Return safe response
        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getStatus()
        );
    }

    public RegisterResponse registerNgo(NgoRegisterRequest request) {
        // reponse aaya    //method to handle   // data from frontend to backend //variable name 
    // Check duplicate email
    if (userRepository.findByEmail(request.getEmail()) != null) {
        throw new RuntimeException("Email already registered");
    }

    // Create User account
    User user = new User();

    user.setName(request.getName());
    user.setEmail(request.getEmail());

    user.setPassword(
            passwordEncoder.encode(request.getPassword())
    );

    user.setRole("NGO_CLINIC");

    // NGO must be approved by admin
    user.setStatus("PENDING");

    // Save User first
    User savedUser = userRepository.save(user);

    // Create NGO profile
    NgoProfile ngoProfile = new NgoProfile();

    ngoProfile.setUser(savedUser);
    ngoProfile.setPhone(request.getPhone());
    ngoProfile.setOrganizationName(
            request.getOrganizationName()
    );
    ngoProfile.setRegistrationNumber(
            request.getRegistrationNumber()
    );
    ngoProfile.setOrganizationType(
            request.getOrganizationType()
    );
    ngoProfile.setLocation(
            request.getLocation()
    );
    ngoProfile.setVerificationDocument(
            request.getVerificationDocument()
    );

    // Save NGO details
    ngoProfileRepository.save(ngoProfile);

    return new RegisterResponse(
            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.getRole(),
            savedUser.getStatus()
    );
}

    // =====================================================
    // APPROVE NGO
    // =====================================================

    public AdminNgoResponse approveNgo(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "NGO/Clinic not found"
                        )
                );

        // Make sure selected account is actually an NGO
        if (!"NGO_CLINIC".equals(user.getRole())) {

            throw new RuntimeException(
                    "Selected user is not an NGO/Clinic"
            );
        }

        // Approve NGO
        user.setStatus("ACTIVE");

        // Save updated user
        User updatedUser = userRepository.save(user);

        // Return safe response without password
        return convertToAdminNgoResponse(updatedUser);
    }

    // =====================================================
    // REJECT NGO
    // =====================================================

    public AdminNgoResponse rejectNgo(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "NGO/Clinic not found"
                        )
                );

        // Make sure selected account is actually an NGO
        if (!"NGO_CLINIC".equals(user.getRole())) {

            throw new RuntimeException(
                    "Selected user is not an NGO/Clinic"
            );
        }

        // Reject NGO
        user.setStatus("REJECTED");

        // Save updated user
        User updatedUser = userRepository.save(user);

        // Return safe response without password
        return convertToAdminNgoResponse(updatedUser);
    }

    // =====================================================
    // GET PENDING NGOS
    // =====================================================

        public List<AdminNgoResponse> getPendingNgos() {

        return userRepository
                .findByRoleAndStatus(
                        "NGO_CLINIC",
                        "PENDING"
                )
                .stream()
                .map(user -> convertToAdminNgoResponse(user))
                .toList();
        }

    // =====================================================
    // GET APPROVED NGOS
    // =====================================================

    public List<AdminNgoResponse> getApprovedNgos() {

        return userRepository
                .findByRoleAndStatus(
                        "NGO_CLINIC",
                        "ACTIVE"
                )
                .stream()
                .map(user -> convertToAdminNgoResponse(user))
                .toList();
    }

    // =====================================================
    // GET REJECTED NGOS
    // =====================================================

    public List<AdminNgoResponse> getRejectedNgos() {

        return userRepository
                .findByRoleAndStatus(
                        "NGO_CLINIC",
                        "REJECTED"
                )
                .stream()
                .map(user -> convertToAdminNgoResponse(user))
                .toList();
    }

    

    // =====================================================
    // CONVERT USER → ADMIN NGO RESPONSE
    // =====================================================

    private AdminNgoResponse convertToAdminNgoResponse(User user) {

        return new AdminNgoResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus()
        );
    }

    // =====================================================
    // LOGIN
    // =====================================================

    public LoginResponse login(LoginRequest loginRequest) {

        // Find user by email
        User user = userRepository.findByEmail(
                loginRequest.getEmail()
        );

        // Check if user exists
        if (user == null) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        // =================================================
        // BLOCK PENDING NGO
        // =================================================

        if ("NGO_CLINIC".equals(user.getRole())
                && "PENDING".equals(user.getStatus())) {

            throw new RuntimeException(
                    "Your NGO/Clinic account is pending admin approval"
            );
        }

        // =================================================
        // BLOCK REJECTED NGO
        // =================================================

        if ("NGO_CLINIC".equals(user.getRole())
                && "REJECTED".equals(user.getStatus())) {

            throw new RuntimeException(
                    "Your NGO/Clinic account registration was rejected"
            );
        }

        // =================================================
// BLOCK INACTIVE ACCOUNT
// =================================================

if ("INACTIVE".equals(user.getStatus())) {

    throw new RuntimeException(
            "Your account has been deactivated by the admin"
    );
}

        // Check password
        if (!passwordEncoder.matches(
                loginRequest.getPassword(),
                user.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        // Generate JWT
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        // Return login response
        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                token
        );
    }

    // =====================================================
    // CREATE VERIFIER
    // =====================================================

    public RegisterResponse createVerifier(User user) {

        // The database assigns these; never accept them from the request
        user.setId(null);
        user.setCreatedAt(null);

        // Check if email already exists
        if (userRepository.findByEmail(user.getEmail()) != null) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        // Verifier role is controlled by backend
        user.setRole("VERIFIER");

        // Verifier created by admin is active
        user.setStatus("ACTIVE");

        // Encrypt password
        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        // Save verifier
        User savedUser = userRepository.save(user);

        // Return safe response
        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getStatus()
        );
    }
}