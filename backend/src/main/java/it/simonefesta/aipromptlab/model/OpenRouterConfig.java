package it.simonefesta.aipromptlab.model;

import it.simonefesta.aipromptlab.config.ApiKeyEncryptor;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "openrouter_config")
public class OpenRouterConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utente_id", nullable = false, unique = true)
    private Utente utente;

    @Convert(converter = ApiKeyEncryptor.class)
    @Column(name = "api_key", nullable = false, length = 512)
    private String apiKey;

    @Column(name = "api_url", nullable = false, length = 255)
    private String apiUrl;

    @Column(nullable = false, length = 100)
    private String modello;

    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal temperatura;

    @Column(name = "max_tokens", nullable = false)
    private Integer maxTokens;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
