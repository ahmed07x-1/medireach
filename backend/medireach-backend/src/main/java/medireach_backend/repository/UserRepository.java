package medireach_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.User;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByEmail(String email);


List<User> findByRoleAndStatus(String role, String status);

    long countByRoleAndStatus(String role, String status);    
    
}