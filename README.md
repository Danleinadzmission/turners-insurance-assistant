# Turners Insurance – Tina, the AI Insurance Consultant

A chat app where **Tina** (powered by Google Gemini) interviews the user and recommends
the most suitable car insurance: **Mechanical Breakdown Insurance (MBI)**,
**Comprehensive Car Insurance**, or **Third Party Car Insurance**.

## How it works

```
Browser (React)  ──/api/chat──►  Express backend  ──►  Google Gemini API
     ▲                               │
     └──────── Tina's reply ─────────┘
```

- **Frontend** (`Frontend/TUNRNERS INSURANCE AGENT`) – React + Vite. Chat window, text box and
  Submit button. Your message appears straight away and Tina's reply is added when it arrives.
- **Backend** (`Backend`) – Express. It sends the whole conversation to Gemini on every request
  (stateless), along with a system prompt.
- **Prompt** (`Backend/prompt.js`) – Tina's role, the 3 products, and the business rules.
  The only hardcoded question is the opt-in question. Tina comes up with every other question
  from the user's answers.

- **Model fallback** – the backend tries `gemini-3.5-flash` first. If Google returns
  "busy", "rate limited" or "timeout", it automatically retries with `gemini-3.8-flash`
  and then `gemini-3.5-flash-lite`. You can change the order with `GEMINI_MODEL` in `.env`.

### Business rules (enforced in the prompt)
- MBI is **not** available for trucks or racing cars.
- Comprehensive is **only** available for vehicles less than 10 years old.

## Setup

1. Get a free Gemini API key: https://aistudio.google.com/apikey
2. Copy `Backend/.env.example` to `Backend/.env` and paste your key:
   ```
   GEMINI_API_KEY=your-key-here
   ```

## Run locally (2 terminals)

```bash
cd Backend
npm install
npm run dev          # http://localhost:5000
```

```bash
cd "Frontend/TUNRNERS INSURANCE AGENT"
npm install
npm run dev          # http://localhost:5173  (proxies /api to the backend)
```

## Run with Docker (Task 4)

Start Docker Desktop, then from the project root:

```bash
docker compose up --build
```

Open http://localhost:8080

| Container  | Image                  | What it does                                            |
|------------|------------------------|---------------------------------------------------------|
| `frontend` | nginx:alpine (2-stage) | Builds the React app, serves it, forwards `/api` to backend |
| `backend`  | node:22-alpine         | Express + Gemini on port 5000 (internal network only)   |

Docker Compose puts both containers on one network, so nginx reaches the backend at
`http://backend:5000`. The backend isn't exposed to the host at all.

Stop with `Ctrl+C`, or run `docker compose down`.

## Test conversations to try

| Scenario | Expected recommendation |
|----------|-------------------------|
| 3-year-old Toyota Corolla, worried about repair bills | Comprehensive + MBI |
| 15-year-old car, low value, tight budget | Third Party (Comprehensive ruled out: 10+ years) |
| Work truck, 5 years old | Comprehensive (MBI ruled out: truck) |
| Say "no" to the opt-in question | Tina doesn't ask anything else |
