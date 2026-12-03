package medireach_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import medireach_backend.entity.Requirement;

public interface RequirementRepository
        extends JpaRepository<Requirement, Long> {

    List<Requirement> findByNgoIdOrderByCreatedAtDesc(
            Long ngoId
    );
}