package medireach_backend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import medireach_backend.entity.User;
import medireach_backend.repository.UserRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    public DataInitializer(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {

        // Check if an ADMIN already exists
        User existingAdmin =
                userRepository.findByEmail("admin@medireach.com");

        if (existingAdmin == null) {

            BCryptPasswordEncoder passwordEncoder =
                    new BCryptPasswordEncoder();

            User admin = new User();

            admin.setName("MediReach Admin");
            admin.setEmail("admin@medireach.com");

            admin.setPassword(
                    passwordEncoder.encode("Admin@123")
            );

            admin.setRole("ADMIN");

            userRepository.save(admin);

            System.out.println(
                    "Initial ADMIN account created successfully."
            );

        } else {

            System.out.println(
                    "ADMIN account already exists."
            );
        }
    }
}