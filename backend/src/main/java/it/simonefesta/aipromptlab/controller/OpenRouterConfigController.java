package it.simonefesta.aipromptlab.controller;

import it.simonefesta.aipromptlab.model.OpenRouterConfig;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.service.OpenRouterConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/openrouter")
@RequiredArgsConstructor
public class OpenRouterConfigController {

    private final OpenRouterConfigService openRouterConfigService;

    @GetMapping("/config")
    public ResponseEntity<?> getConfig(@AuthenticationPrincipal Utente utente) {
        var opt = openRouterConfigService.getConfig(utente.getId());
        if (opt.isPresent()) {
            return ResponseEntity.ok(opt.get());
        }
        return ResponseEntity.ok(Map.of());
    }

    @PutMapping("/config")
    public ResponseEntity<?> saveConfig(@AuthenticationPrincipal Utente utente,
                                        @RequestBody Map<String, Object> body) {
        String apiKey = (String) body.get("apiKey");
        String apiUrl = (String) body.get("apiUrl");
        String modello = (String) body.get("modello");
        BigDecimal temperatura = body.get("temperatura") != null
            ? BigDecimal.valueOf(((Number) body.get("temperatura")).doubleValue())
            : null;
        Integer maxTokens = body.get("maxTokens") != null
            ? ((Number) body.get("maxTokens")).intValue()
            : null;

        if (apiKey == null || apiKey.isBlank() ||
            modello == null || modello.isBlank() ||
            temperatura == null || maxTokens == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "apiKey, modello, temperatura e maxTokens obbligatori"));
        }

        if (apiUrl == null || apiUrl.isBlank()) {
            apiUrl = "https://openrouter.ai/api/v1";
        }

        OpenRouterConfig config = openRouterConfigService.saveConfig(
            utente, apiKey, apiUrl, modello, temperatura, maxTokens);

        return ResponseEntity.ok(config);
    }
}
