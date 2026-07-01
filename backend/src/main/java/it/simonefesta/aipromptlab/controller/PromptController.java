package it.simonefesta.aipromptlab.controller;

import it.simonefesta.aipromptlab.model.Prompt;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.service.PromptService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prompts")
@RequiredArgsConstructor
public class PromptController {

    private final PromptService promptService;

    private static final List<String> ALLOWED_SORT_FIELDS = List.of("id", "titolo", "createdAt", "updatedAt");

    @GetMapping
    public ResponseEntity<List<Prompt>> findAll(
            @AuthenticationPrincipal Utente utente,
            @RequestParam(defaultValue = "id") String sort,
            @RequestParam(defaultValue = "asc") String order
    ) {
        if (!ALLOWED_SORT_FIELDS.contains(sort)) {
            sort = "id";
        }
        Sort.Direction dir = order.equalsIgnoreCase("desc")
            ? Sort.Direction.DESC
            : Sort.Direction.ASC;
        Sort sortObj = Sort.by(dir, sort);
        List<Prompt> prompts = promptService.getUserPrompts(utente.getId(), sortObj);
        return ResponseEntity.ok(prompts);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> findById(@PathVariable Long id) {
        Prompt prompt = promptService.getById(id);
        return ResponseEntity.ok(prompt);
    }

    @PostMapping
    public ResponseEntity<?> create(@AuthenticationPrincipal Utente utente,
                                    @RequestBody Map<String, String> body) {
        String titolo = body.get("titolo");
        String descrizione = body.get("descrizione");

        if (titolo == null || titolo.isBlank() || descrizione == null || descrizione.isBlank()) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Titolo e descrizione obbligatori"));
        }

        Prompt prompt = promptService.create(utente, titolo, descrizione);
        return ResponseEntity.ok(prompt);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@AuthenticationPrincipal Utente utente,
                                    @PathVariable Long id,
                                    @RequestBody Map<String, String> body) {
        String titolo = body.get("titolo");
        String descrizione = body.get("descrizione");

        if (titolo == null || titolo.isBlank() || descrizione == null || descrizione.isBlank()) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Titolo e descrizione obbligatori"));
        }

        Prompt prompt = promptService.update(id, titolo, descrizione);
        return ResponseEntity.ok(prompt);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        promptService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
