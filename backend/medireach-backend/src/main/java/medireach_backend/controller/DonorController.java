package medireach_backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/donor")
public class DonorController {

    private final UserRepository userRepository;

    public DonorController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/test")
    public String donorTest() {
        return "Donor access successful!";
    }

    // The user is taken from the JWT, so a donor can only see their own profile
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName());

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }

        return ResponseEntity.ok(toProfile(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @RequestBody Map<String, String> request) {

        User user = userRepository.findByEmail(authentication.getName());

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }

        String name = request.get("name");

        if (name == null || name.isBlank() || name.trim().length() > 100) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Enter a name of up to 100 characters"));
        }

        user.setName(name.trim());
        userRepository.save(user);

        return ResponseEntity.ok(toProfile(user));
    }

    private Map<String, Object> toProfile(User user) {

        Map<String, Object> profile = new HashMap<>();
        profile.put("name", user.getName());
        profile.put("email", user.getEmail());
        profile.put("status", user.getStatus());
        profile.put("createdAt", user.getCreatedAt());
        return profile;
    }
}
