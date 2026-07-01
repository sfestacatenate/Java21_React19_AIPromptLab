package it.simonefesta.aipromptlab.service;

import it.simonefesta.aipromptlab.model.OpenRouterConfig;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.repository.OpenRouterConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OpenRouterConfigService {

    private final OpenRouterConfigRepository repository;

    @Transactional(readOnly = true)
    public Optional<OpenRouterConfig> getConfig(Long utenteId) {
        return repository.findByUtenteId(utenteId);
    }

    @Transactional
    public OpenRouterConfig saveConfig(Utente utente, String apiKey, String apiUrl,
                                       String modello, BigDecimal temperatura, Integer maxTokens) {
        OpenRouterConfig config = repository.findByUtenteId(utente.getId())
            .orElseGet(() -> {
                var c = new OpenRouterConfig();
                c.setUtente(utente);
                return c;
            });

        config.setApiKey(apiKey);
        config.setApiUrl(apiUrl);
        config.setModello(modello);
        config.setTemperatura(temperatura);
        config.setMaxTokens(maxTokens);

        return repository.save(config);
    }
}
