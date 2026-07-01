# AI Prompt Lab

Applicazione web per la gestione di prompt AI e l'interazione con modelli linguistici tramite **Open Router**. Gli utenti possono creare, modificare e organizzare prompt, configurarli con parametri personalizzati (modello, temperatura, max token) e avviare chat contestuali con l'LLM scelto.

## Tecnologie utilizzate

### Backend
- **Java 21**
- **Spring Boot 4.1.0** (Web MVC, Security, Data JPA)
- **Spring Security** con autenticazione cookie-based
- **Flyway** per le migrazioni del database
- **MySQL 8** come database relazionale
- **springdoc-openapi** (Swagger UI) per la documentazione delle API
- **AES-256/GCM** per la cifratura delle API key a riposo
- **Lombok**

### Frontend
- **React 19** con **TypeScript 6**
- **Vite 8** come build tool
- **React Router DOM 7** per il routing lato client
- **FontAwesome** per le icone
- **ESLint 10** per il linting

## Autenticazione

L'autenticazione è **cookie-based con refresh token** (nessun JWT). Il backend è stateless (nessuna HttpSession).

### Flusso di login
1. L'utente invia `email` + `password` a `POST /api/auth/login`.
2. Il backend verifica le credenziali con **BCrypt**.
3. Se valide, viene generato un **RefreshToken** (UUID casuale) salvato nella tabella `refresh_tokens` con scadenza a 7 giorni.
4. Il token viene restituito come cookie HTTP **HttpOnly**, **SameSite=Lax** (`refresh_token`).
5. Il cookie viene inviato automaticamente dal browser a ogni richiesta successiva.

### Validazione delle richieste
Il `TokenAuthenticationFilter` intercetta ogni richiesta (escluse `/api/auth/**`), legge il cookie `refresh_token`, lo cerca nel database e, se valido e non scaduto, imposta l'utente nel `SecurityContext`.

### Refresh automatico
`POST /api/auth/refresh` legge il cookie, elimina il vecchio token, ne genera uno nuovo e lo restituisce come nuovo cookie. Sul frontend, `AuthContext` chiama `/api/auth/me` al mount per ripristinare la sessione.

### CSRF
La protezione CSRF è attiva per le richieste non-GET tramite cookie `XSRF-TOKEN` (letto e inviato automaticamente dal frontend come header `X-XSRF-TOKEN`). Le rotte `/api/auth/**`, Swagger e OpenAPI sono escluse.

### Logout
`POST /api/auth/logout` elimina il token dalla tabella `refresh_tokens` e cancella il cookie.

## Collegamento con Open Router

### Configurazione
Ogni utente può salvare la propria configurazione Open Router tramite `PUT /api/openrouter/config`:
- **API Key** — cifrata con **AES-256/GCM** prima di essere salvata nel database (decifrata automaticamente in lettura tramite `AttributeConverter` JPA)
- **API URL** — default `https://openrouter.ai/api/v1`
- **Modello** — default `openai/gpt-4o-mini`
- **Temperatura** — default `0.70`
- **Max token** — default `2048`

### Invio messaggi
`POST /api/chat/send`:
1. Carica la configurazione Open Router dell'utente autenticato.
2. Costruisce un array messaggi: `[{role: "system", content: contestoPrompt}, ...messaggiChat]`.
3. Invia una POST a `{apiUrl}/chat/completions` con header `Authorization: Bearer {apiKey}` usando `java.net.http.HttpClient`.
4. Restituisce la risposta grezza dell'API Open Router.

### Frontend chat
`ChatPage.tsx` invia al backend gli ultimi 10 messaggi della conversazione come contesto. I messaggi utente sono allineati a destra, quelli dell'assistant a sinistra.

## Prerequisiti

- **Java 21** (JDK 21+)
- **Maven** (o il wrapper `mvnw` incluso)
- **Node.js** (versione recente, 20+)
- **MySQL 8** in esecuzione su `localhost:3306`

## Collegamento al database e migrazione con Flyway

### 1. Creare il database

```sql
CREATE DATABASE IF NOT EXISTS ai_prompt_lab;
```

### 2. Configurazione della connessione

In `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ai_prompt_lab?useSSL=false&serverTimezone=Europe/Rome&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
```

### 3. Eseguire la migrazione

```bash
cd backend
mvn flyway:migrate
```

Flyway esegue lo script `V1__init_database.sql` che crea le tabelle (`utenti`, `refresh_tokens`, `openrouter_config`, `prompts`) e inserisce i dati di seed.

### Utenti seed (dati di default)

| Nome | Cognome | Email | Password | Ruolo |
|---|---|---|---|---|
| Mario | Rossi | mario.rossi@example.com | `password123` | USER |
| Giulia | Bianchi | giulia.bianchi@example.com | `password123` | USER |
| Luca | Verdi | luca.verdi@example.com | `password123` | USER |
| Admin | System | admin@example.com | `admin` | ADMIN |

## Avvio

### Backend

```bash
cd backend
mvn spring-boot:run
```

Il backend si avvia su `http://localhost:8080`.

Swagger UI disponibile su `http://localhost:8080/swagger-ui/`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Il frontend si avvia su `http://localhost:5172`.

Il proxy Vite (`vite.config.ts`) inoltra le richieste `/api/*` a `http://localhost:8080`.

## API disponibili

### Pubbliche (nessuna autenticazione richiesta)

| Metodo | Endpoint | Descrizione |
|---|---|---|
| POST | `/api/auth/login` | Login con email e password |
| POST | `/api/auth/refresh` | Refresh del token di sessione |
| POST | `/api/auth/logout` | Logout (invalida il token) |
| GET | `/api/auth/me` | Recupera l'utente corrente dal cookie |

### Autenticate (cookie `refresh_token` valido richiesto)

| Metodo | Endpoint | Descrizione |
|---|---|---|
| GET | `/api/prompts` | Elenco prompt dell'utente (query param: `sort`, `order`) |
| GET | `/api/prompts/{id}` | Dettaglio prompt |
| POST | `/api/prompts` | Crea nuovo prompt |
| PUT | `/api/prompts/{id}` | Aggiorna prompt |
| DELETE | `/api/prompts/{id}` | Elimina prompt |
| GET | `/api/openrouter/config` | Recupera configurazione Open Router |
| PUT | `/api/openrouter/config` | Salva/aggiorna configurazione Open Router |
| POST | `/api/chat/send` | Invia messaggio a Open Router |
| GET | `/api/utenti` | Elenco utenti (solo ADMIN) |
| PUT | `/api/utenti/{id}` | Modifica nome/cognome utente (solo ADMIN) |
| DELETE | `/api/utenti/{id}` | Elimina utente (solo ADMIN) |
