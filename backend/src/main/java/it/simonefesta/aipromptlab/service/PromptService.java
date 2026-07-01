package it.simonefesta.aipromptlab.service;

import it.simonefesta.aipromptlab.model.Prompt;
import it.simonefesta.aipromptlab.model.Utente;
import it.simonefesta.aipromptlab.repository.PromptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PromptService {

    private final PromptRepository repository;

    @Transactional(readOnly = true)
    public List<Prompt> getUserPrompts(Long utenteId, Sort sort) {
        return repository.findByUtenteId(utenteId, sort);
    }

    @Transactional(readOnly = true)
    public Prompt getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Prompt non trovato"));
    }

    @Transactional
    public Prompt create(Utente utente, String titolo, String descrizione) {
        Prompt prompt = new Prompt();
        prompt.setUtente(utente);
        prompt.setTitolo(titolo);
        prompt.setDescrizione(descrizione);
        return repository.save(prompt);
    }

    @Transactional
    public Prompt update(Long id, String titolo, String descrizione) {
        Prompt prompt = getById(id);
        prompt.setTitolo(titolo);
        prompt.setDescrizione(descrizione);
        return repository.save(prompt);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
