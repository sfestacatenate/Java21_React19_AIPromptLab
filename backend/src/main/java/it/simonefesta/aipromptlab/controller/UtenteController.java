package it.simonefesta.aipromptlab.controller;

import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.service.UtenteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/utenti")
@RequiredArgsConstructor
public class UtenteController {

    private final UtenteService utenteService;

    private static final List<String> ALLOWED_SORT_FIELDS = List.of("id", "nome", "cognome", "email");

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Utente>> findAll(
            @RequestParam(defaultValue = "id") String sort,
            @RequestParam(defaultValue = "asc") String order
    ) {
        if (!ALLOWED_SORT_FIELDS.contains(sort)) {
            sort = "id";
        }
        Sort.Direction dir = order.equalsIgnoreCase("desc")
            ? Sort.Direction.DESC
            : Sort.Direction.ASC;
        List<Utente> utenti = utenteService.findAllNonAdmin(Sort.by(dir, sort));
        return ResponseEntity.ok(utenti);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String nome = body.get("nome");
        String cognome = body.get("cognome");
        if (nome == null || cognome == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Nome e cognome obbligatori"));
        }
        Utente utente = utenteService.updateUser(id, nome, cognome);
        return ResponseEntity.ok(utente);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        utenteService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
