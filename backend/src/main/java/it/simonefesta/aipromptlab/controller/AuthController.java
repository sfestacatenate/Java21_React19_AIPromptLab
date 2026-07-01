package it.simonefesta.aipromptlab.controller;

import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.service.UtenteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UtenteService utenteService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body,
                                   HttpServletResponse response) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email e password obbligatorie"));
        }

        Optional<Utente> utenteOpt = utenteService.authenticate(email, password);
        if (utenteOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "Credenziali non valide"));
        }

        Utente utente = utenteOpt.get();
        String token = utenteService.createRefreshToken(utente);

        var cookie = new jakarta.servlet.http.Cookie("refresh_token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 60 * 60);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);

        return ResponseEntity.ok(Map.of(
            "id", utente.getId(),
            "nome", utente.getNome(),
            "cognome", utente.getCognome(),
            "email", utente.getEmail(),
            "ruolo", utente.getRuolo()
        ));
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(HttpServletRequest request,
                                     HttpServletResponse response) {
        String token = readCookie(request, "refresh_token");
        if (token == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Nessun token presente"));
        }

        Optional<Utente> utenteOpt = utenteService.refreshSession(token);
        if (utenteOpt.isEmpty()) {
            clearCookie(response);
            return ResponseEntity.status(401).body(Map.of("message", "Token non valido o scaduto"));
        }

        Utente utente = utenteOpt.get();
        String newToken = utenteService.createRefreshToken(utente);

        var cookie = new jakarta.servlet.http.Cookie("refresh_token", newToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 60 * 60);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);

        return ResponseEntity.ok(Map.of(
            "id", utente.getId(),
            "nome", utente.getNome(),
            "cognome", utente.getCognome(),
            "email", utente.getEmail(),
            "ruolo", utente.getRuolo()
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request,
                                    HttpServletResponse response) {
        String token = readCookie(request, "refresh_token");
        if (token != null) {
            utenteService.invalidateRefreshToken(token);
        }
        clearCookie(response);
        return ResponseEntity.ok(Map.of("message", "Logout effettuato"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpServletRequest request) {
        String token = readCookie(request, "refresh_token");
        if (token == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Non autenticato"));
        }

        return utenteService.validateAndGetUtente(token)
            .map(utente -> ResponseEntity.ok(Map.of(
                "id", utente.getId(),
                "nome", utente.getNome(),
                "cognome", utente.getCognome(),
                "email", utente.getEmail(),
                "ruolo", utente.getRuolo()
            )))
            .orElse(ResponseEntity.status(401).body(Map.of("message", "Token non valido")));
    }

    private String readCookie(HttpServletRequest request, String name) {
        var cookies = request.getCookies();
        if (cookies != null) {
            for (var cookie : cookies) {
                if (name.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    private void clearCookie(HttpServletResponse response) {
        var cookie = new jakarta.servlet.http.Cookie("refresh_token", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}
