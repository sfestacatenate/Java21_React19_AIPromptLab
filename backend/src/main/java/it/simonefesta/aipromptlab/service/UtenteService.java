package it.simonefesta.aipromptlab.service;

import it.simonefesta.aipromptlab.model.RefreshToken;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.repository.RefreshTokenRepository;
import it.simonefesta.aipromptlab.repository.UtenteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;



import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UtenteService implements UserDetailsService {

    private final UtenteRepository utenteRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Utente> findAll() {
        return utenteRepository.findAll();
    }

    public Optional<Utente> authenticate(String email, String password) {
        Optional<Utente> utenteOpt = utenteRepository.findByEmail(email);
        if (utenteOpt.isPresent()) {
            Utente utente = utenteOpt.get();
            if (passwordEncoder.matches(password, utente.getPassword())) {
                return Optional.of(utente);
            }
        }
        return Optional.empty();
    }

    @Transactional
    public String createRefreshToken(Utente utente) {
        refreshTokenRepository.deleteByUtenteId(utente.getId());

        String token = UUID.randomUUID().toString();
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUtente(utente);
        refreshToken.setToken(token);
        refreshToken.setExpiryDate(LocalDateTime.now().plusDays(7));
        refreshTokenRepository.save(refreshToken);
        return token;
    }

    @Transactional
    public Optional<Utente> refreshSession(String token) {
        Optional<RefreshToken> rtOpt = refreshTokenRepository.findByTokenWithUtente(token);
        if (rtOpt.isEmpty() || rtOpt.get().isExpired()) {
            rtOpt.ifPresent(refreshTokenRepository::delete);
            return Optional.empty();
        }

        refreshTokenRepository.delete(rtOpt.get());
        Utente utente = rtOpt.get().getUtente();
        return Optional.of(utente);
    }

    @Transactional(readOnly = true)
    public Optional<Utente> validateAndGetUtente(String token) {
        return refreshTokenRepository.findByTokenWithUtente(token)
            .filter(rt -> !rt.isExpired())
            .map(RefreshToken::getUtente);
    }

    @Transactional
    public void invalidateRefreshToken(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshTokenRepository::delete);
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return utenteRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Utente non trovato: " + email));
    }

    public Optional<Utente> findByEmail(String email) {
        return utenteRepository.findByEmail(email);
    }

    @Transactional(readOnly = true)
    public List<Utente> findAllNonAdmin(Sort sort) {
        return utenteRepository.findByRuoloNot("ADMIN", sort);
    }

    @Transactional
    public Utente updateUser(Long id, String nome, String cognome) {
        Utente utente = utenteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Utente non trovato"));
        utente.setNome(nome);
        utente.setCognome(cognome);
        return utenteRepository.save(utente);
    }

    @Transactional
    public void deleteUser(Long id) {
        refreshTokenRepository.deleteByUtenteId(id);
        utenteRepository.deleteById(id);
    }
}
