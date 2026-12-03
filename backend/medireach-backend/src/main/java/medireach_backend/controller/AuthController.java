package medireach_backend.controller; //handles authentication and account-related operations.

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import medireach_backend.dto.ForgotPasswordRequest;
import medireach_backend.dto.LoginRequest;
import medireach_backend.dto.LoginResponse;
import medireach_backend.dto.NgoRegisterRequest;
import medireach_backend.dto.RegisterResponse;
import medireach_backend.dto.ResetPasswordRequest;
import medireach_backend.dto.VerifyOtpRequest;
import medireach_backend.entity.User;
import medireach_backend.service.AuthService;
import medireach_backend.service.PasswordResetService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    public AuthController(
            AuthService authService,
            PasswordResetService passwordResetService) {

        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    // =====================================================
    // NORMAL REGISTRATION
    // =====================================================

    @PostMapping("/register")
    public RegisterResponse register(
            @RequestBody User user) {

        return authService.register(user);
    }

    // =====================================================
    // LOGIN
    // =====================================================

    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest loginRequest) {

        return authService.login(loginRequest);
    }

    // =====================================================
    // NGO / CLINIC REGISTRATION
    // =====================================================

    @PostMapping("/register/ngo")
    public RegisterResponse registerNgo(
            @RequestBody NgoRegisterRequest request) {

        return authService.registerNgo(request);
    }

    // =====================================================
    // FORGOT PASSWORD - SEND OTP
    // =====================================================

    @PostMapping("/forgot-password")
    public String forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        passwordResetService.sendOtp(
                request.getEmail()
        );

        return "OTP sent successfully to your email";
    }

    // =====================================================
    // VERIFY OTP
    // =====================================================

    @PostMapping("/verify-otp")
    public String verifyOtp(
            @RequestBody VerifyOtpRequest request) {

        passwordResetService.verifyOtp(
                request.getEmail(),
                request.getOtp()
        );

        return "OTP verified successfully";
    }

    // =====================================================
    // RESET PASSWORD
    // =====================================================

    @PostMapping("/reset-password")
    public String resetPassword(
            @RequestBody ResetPasswordRequest request) {

        passwordResetService.resetPassword(
                request.getEmail(),
                request.getOtp(),
                request.getNewPassword()
        );

        return "Password reset successfully";
    }
}