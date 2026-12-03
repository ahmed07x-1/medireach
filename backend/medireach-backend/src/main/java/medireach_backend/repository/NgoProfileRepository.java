
package medireach_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.NgoProfile;

public interface NgoProfileRepository extends JpaRepository<NgoProfile, Long> {

    Optional<NgoProfile> findByUserId(Long userId);
}