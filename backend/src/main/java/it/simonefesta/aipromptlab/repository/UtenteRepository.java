package it.simonefesta.aipromptlab.repository;

import it.simonefesta.aipromptlab.model.Utente;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UtenteRepository extends JpaRepository<Utente, Long> {
    Optional<Utente> findByEmail(String email);

    @Query("SELECT u FROM Utente u WHERE u.ruolo <> :ruolo")
    List<Utente> findByRuoloNot(@Param("ruolo") String ruolo, Sort sort);
}
