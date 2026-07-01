package it.simonefesta.aipromptlab.repository;

import it.simonefesta.aipromptlab.model.Prompt;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PromptRepository extends JpaRepository<Prompt, Long> {
    List<Prompt> findByUtenteId(Long utenteId, Sort sort);
}
