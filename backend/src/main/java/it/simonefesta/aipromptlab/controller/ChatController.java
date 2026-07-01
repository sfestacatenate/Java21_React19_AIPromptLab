package it.simonefesta.aipromptlab.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import it.simonefesta.aipromptlab.model.OpenRouterConfig;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.service.OpenRouterConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final OpenRouterConfigService configService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @PostMapping("/send")
    public ResponseEntity<?> send(@AuthenticationPrincipal Utente utente,
                                  @RequestBody Map<String, Object> body) {
        OpenRouterConfig config = configService.getConfig(utente.getId())
            .orElseThrow(() -> new RuntimeException("Configurazione OpenRouter non trovata. Configurala prima nella sezione OpenRouter."));

        String context = (String) body.get("context");

        @SuppressWarnings("unchecked")
        List<Map<String, String>> chatMessages = (List<Map<String, String>>) body.get("messages");
        if (chatMessages == null) {
            chatMessages = List.of();
        }

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", context != null ? context : ""));
        messages.addAll(chatMessages);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", config.getModello());
        requestBody.put("messages", messages);
        requestBody.put("temperature", config.getTemperatura());
        requestBody.put("max_tokens", config.getMaxTokens());

        try {
            String apiUrl = config.getApiUrl();
            if (!apiUrl.endsWith("/chat/completions")) {
                apiUrl = apiUrl.replaceAll("/+$", "") + "/chat/completions";
            }

            String json = objectMapper.writeValueAsString(requestBody);

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(apiUrl))
                .header("Authorization", "Bearer " + config.getApiKey())
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return ResponseEntity.status(response.statusCode())
                    .body(Map.of("message", "Errore dalla API OpenRouter: " + response.body()));
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = objectMapper.readValue(response.body(), Map.class);

            return ResponseEntity.ok(responseBody);
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Errore durante la comunicazione con OpenRouter: " + e.getMessage(), e);
        }
    }
}
