# Turners Insurance Assistant ("Tina")

A chat assistant powered by the Google Gemini API that interviews customers and recommends the most suitable Turners car insurance product. Built for Turners Cars as part of Mission Ready, 2026.

## Features

- Chat with Tina, an AI insurance consultant, in a React chat window
- Tina asks her own follow-up questions based on the customer's answers, after a single opt-in question
- Recommends Mechanical Breakdown Insurance (MBI), Comprehensive Car Insurance or Third Party Car Insurance
- Applies Turners' business rules: no MBI for trucks or racing cars, and Comprehensive only for vehicles under 10 years old
- Falls back to other Gemini models automatically if the first one is busy, rate-limited or times out

## Tech stack

- **Front end:** React 19, Vite, served by nginx in Docker
- **Back end:** Node.js, Express 5, Google Gen AI SDK (`@google/genai`)
- **AI:** Google Gemini API
- **Containers:** Docker, Docker Compose
- **Tooling:** Oxlint

## Getting started

You need Node.js and a free Gemini API key from Google AI Studio.

```bash
git clone https://github.com/Danleinadzmission/turners-insurance-assistant.git
cd turners-insurance-assistant
```

Copy `Backend/.env.example` to `Backend/.env` and fill in:

```
GEMINI_API_KEY=
# Optional: comma-separated list of models to try, in order
# GEMINI_MODEL=
```

**Run locally (two terminals)**

```bash
cd Backend
npm install
npm run dev        # http://localhost:5000
```

```bash
cd "Frontend/TUNRNERS INSURANCE AGENT"
npm install
npm run dev        # http://localhost:5173, forwards /api to the back end
```

**Or run with Docker**

```bash
docker compose up --build
```

Then open http://localhost:8080. The back end is only reachable inside the Docker network.

## Usage

Answer Tina's opt-in question, then tell her about your vehicle and what you're worried about. She'll ask follow-up questions and recommend one or more insurance products with reasons.

| Try this | Expected recommendation |
| --- | --- |
| 3-year-old Toyota Corolla, worried about repair bills | Comprehensive + MBI |
| 15-year-old car, low value, tight budget | Third Party |
| Work truck, 5 years old | Comprehensive (no MBI for trucks) |

![Screenshot of the chat with Tina](docs/screenshot.png)
<!-- TODO: add a screenshot at docs/screenshot.png -->

## My role

- Built the React front end
- Tested the back-end API
