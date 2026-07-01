CREATE TABLE utenti (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    cognome VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    ruolo VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_utenti_email (email)
);

CREATE TABLE refresh_tokens (
    id BIGINT NOT NULL AUTO_INCREMENT,
    utente_id BIGINT NOT NULL,
    token VARCHAR(255) NOT NULL,
    expiry_date DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_refresh_tokens_token (token),
    CONSTRAINT fk_refresh_tokens_utente FOREIGN KEY (utente_id) REFERENCES utenti(id) ON DELETE CASCADE
);

INSERT INTO utenti (nome, cognome, email, password, ruolo)
VALUES
    ('Mario', 'Rossi', 'mario.rossi@example.com', '$2a$10$BsGLp6WwnDYdfhSe4/urHeNy9nCOSPU1l4YRffgBYXJnX5S3BRw.S', 'USER'),
    ('Giulia', 'Bianchi', 'giulia.bianchi@example.com', '$2a$10$BsGLp6WwnDYdfhSe4/urHeNy9nCOSPU1l4YRffgBYXJnX5S3BRw.S', 'USER'),
    ('Luca', 'Verdi', 'luca.verdi@example.com', '$2a$10$BsGLp6WwnDYdfhSe4/urHeNy9nCOSPU1l4YRffgBYXJnX5S3BRw.S', 'USER'),
    ('Admin', 'System', 'admin@example.com', '$2a$10$hnS/qLcui1TdzC/u3R6c6.O5x7SeHFnHuSzPQ3ojPAlG/wy0/PXvK', 'ADMIN');

CREATE TABLE openrouter_config (
    id BIGINT NOT NULL AUTO_INCREMENT,
    utente_id BIGINT NOT NULL,
    api_key VARCHAR(512) NOT NULL,
    api_url VARCHAR(255) NOT NULL DEFAULT 'https://openrouter.ai/api/v1',
    modello VARCHAR(100) NOT NULL DEFAULT 'openai/gpt-4o-mini',
    temperatura DECIMAL(3,2) NOT NULL DEFAULT 0.70,
    max_tokens INT NOT NULL DEFAULT 2048,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_openrouter_config_utente (utente_id),
    CONSTRAINT fk_openrouter_config_utente FOREIGN KEY (utente_id) REFERENCES utenti(id) ON DELETE CASCADE
);

CREATE TABLE prompts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    utente_id BIGINT NOT NULL,
    titolo VARCHAR(255) NOT NULL,
    descrizione TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_prompts_utente FOREIGN KEY (utente_id) REFERENCES utenti(id) ON DELETE CASCADE
);
