# AI Chatbot — Node.js, LangChain and OpenAI

An intermediate backend project featuring persistent conversations, PostgreSQL history, LangChain prompt orchestration and Server-Sent Events (SSE) streaming.

## Requirements

- Node.js 22+
- PostgreSQL 16+ (or Docker)
- OpenAI API key

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.

3. Start PostgreSQL and create the database:

   ```sql
   CREATE DATABASE ai_chatbot;
   ```

4. Run the migration:

   ```bash
   psql "postgresql://postgres:postgres@localhost:5432/ai_chatbot" -f migrations/001_create_tables.sql
   ```

5. Start the API:

   ```bash
   npm run dev
   ```

The API listens on `http://localhost:3000`.

## Docker setup

Copy `.env.example` to `.env`. For Docker Compose, set:

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/ai_chatbot
```

Then run:

```bash
docker compose up -d --build
docker compose exec -T postgres psql -U postgres -d ai_chatbot < migrations/001_create_tables.sql
```

## API

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/conversations` | Create a conversation |
| GET | `/conversations` | List conversations |
| GET | `/conversations/:id/messages` | Get messages |
| POST | `/conversations/:id/messages` | Send a message; wait for full response |
| POST | `/conversations/:id/messages/stream` | Send a message; receive SSE tokens |
| DELETE | `/conversations/:id` | Delete a conversation |

Create a conversation:

```bash
curl -X POST http://localhost:3000/api/conversations \
  -H 'Content-Type: application/json' \
  -d '{"title":"Learning Node.js"}'
```

Send a message:

```bash
curl -X POST http://localhost:3000/api/conversations/CONVERSATION_ID/messages \
  -H 'Content-Type: application/json' \
  -d '{"message":"Explain the Node.js event loop"}'
```

Stream a response:

```bash
curl -N -X POST http://localhost:3000/api/conversations/CONVERSATION_ID/messages/stream \
  -H 'Content-Type: application/json' \
  -d '{"message":"Explain microservices"}'
```

## Tests

```bash
npm test
```

Tests cover validation and basic HTTP behavior. Database and OpenAI integration tests require separately configured test infrastructure and are not run by the default test suite.

## Architecture

- `controllers`: HTTP request/response handling
- `services`: conversation orchestration and LLM calls
- `repositories`: PostgreSQL access
- `prompts`: system instructions
- `validators`: request schemas
- `middlewares`: validation and error handling
- `migrations`: database schema

## Important production hardening

This is a learning MVP, not a public multi-user deployment as-is.

Before production:
- Add authentication and authorize every conversation by owner/user ID.
- Never expose conversations based only on UUIDs.
- Add per-user rate limits and spending limits.
- Add database migrations tooling and backups.
- Add request cancellation and handle partial/failed generations.
- Add token counting and context-window management.
- Add observability, audit logging and secret management.
- Configure CORS for the exact production frontend origin.
- Use TLS and a managed database.
- Review prompt-injection and data-retention requirements.

The project persists user messages before generation. If model generation fails, the user message remains in history; production systems should expose generation status and retry behavior explicitly.
