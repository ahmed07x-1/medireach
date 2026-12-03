package medireach_backend.service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.security.SecureRandom;
import java.time.LocalDateTime;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import medireach_backend.entity.PasswordResetToken;
import medireach_backend.entity.User;
import medireach_backend.repository.PasswordResetTokenRepository;
import medireach_backend.repository.UserRepository;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final BCryptPasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom = new SecureRandom();

    // Wrong guesses per OTP; the OTP is cancelled after 5
    private final Map<Long, Integer> failedAttempts =
            new ConcurrentHashMap<>();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // =====================================================
    // SEND OTP
    // =====================================================

    public void sendOtp(String email) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        email = email.trim().toLowerCase();

        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new RuntimeException(
                    "No account found with this email"
            );
        }

        // Generate 6 digit OTP
        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        // Expire previous active OTPs
        tokenRepository
                .findTopByEmailAndUsedFalseOrderByIdDesc(email)
                .ifPresent(oldToken -> {
                    oldToken.setUsed(true);
                    tokenRepository.save(oldToken);
                });

        // OTP valid for 10 minutes
        PasswordResetToken resetToken =
                new PasswordResetToken(
                        email,
                        otp,
                        LocalDateTime.now().plusMinutes(10)
                );

        tokenRepository.save(resetToken);

        // Send email
        emailService.sendOtpEmail(email, otp);
    }

    // =====================================================
    // VERIFY OTP
    // =====================================================

    public void verifyOtp(
            String email,
            String otp) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (otp == null || otp.isBlank()) {
            throw new RuntimeException("OTP is required");
        }

        email = email.trim().toLowerCase();
        otp = otp.trim();

        PasswordResetToken token =
                tokenRepository
                        .findTopByEmailAndUsedFalseOrderByIdDesc(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid or expired OTP"
                                )
                        );

        if (token.getExpiryTime()
                .isBefore(LocalDateTime.now())) {

            throw new RuntimeException(
                    "OTP has expired. Please request a new OTP"
            );
        }

        if (!token.getOtp().equals(otp)) {

            recordFailedAttempt(token);

            throw new RuntimeException(
                    "Invalid OTP"
            );
        }
    }

    // =====================================================
    // RESET PASSWORD
    // =====================================================

    public void resetPassword(
            String email,
            String otp,
            String newPassword) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (otp == null || otp.isBlank()) {
            throw new RuntimeException("OTP is required");
        }

        if (newPassword == null
                || newPassword.length() < 6) {

            throw new RuntimeException(
                    "Password must be at least 6 characters"
            );
        }

        email = email.trim().toLowerCase();
        otp = otp.trim();

        // Find latest valid OTP
        PasswordResetToken token =
                tokenRepository
                        .findTopByEmailAndUsedFalseOrderByIdDesc(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid or expired OTP"
                                )
                        );

        // Check expiry
        if (token.getExpiryTime()
                .isBefore(LocalDateTime.now())) {

            throw new RuntimeException(
                    "OTP has expired. Please request a new OTP"
            );
        }

        // Check OTP
        if (!token.getOtp().equals(otp)) {

            recordFailedAttempt(token);

            throw new RuntimeException(
                    "Invalid OTP"
            );
        }

        // Find user
        User user =
                userRepository.findByEmail(email);

        if (user == null) {

            throw new RuntimeException(
                    "User account not found"
            );
        }

        // Encrypt new password
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        // Save updated user
        userRepository.save(user);

        // Mark OTP as used
        token.setUsed(true);
        tokenRepository.save(token);
    }

    private void recordFailedAttempt(PasswordResetToken token) {

        int attempts =
                failedAttempts.merge(token.getId(), 1, Integer::sum);

        if (attempts >= 5) {
            token.setUsed(true);
            tokenRepository.save(token);
            failedAttempts.remove(token.getId());
        }
    }
}
