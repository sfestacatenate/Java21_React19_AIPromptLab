package it.simonefesta.aipromptlab.repository;

import it.simonefesta.aipromptlab.model.OpenRouterConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OpenRouterConfigRepository extends JpaRepository<OpenRouterConfig, Long> {
    Optional<OpenRouterConfig> findByUtenteId(Long utenteId);
}
