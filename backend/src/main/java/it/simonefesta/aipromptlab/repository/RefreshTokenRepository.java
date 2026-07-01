package it.simonefesta.aipromptlab.repository;

import it.simonefesta.aipromptlab.model.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);

    @Query("SELECT rt FROM RefreshToken rt JOIN FETCH rt.utente WHERE rt.token = :token")
    Optional<RefreshToken> findByTokenWithUtente(@Param("token") String token);

    void deleteByUtenteId(Long utenteId);
}
