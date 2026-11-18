import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { OPENING_MESSAGE, SYSTEM_INSTRUCTION } from "./prompt.js";

const PORT = process.env.PORT || 5000;
// Comma-separated list: the first model is tried first; if it's overloaded or
// unavailable, the next one is used. Keeps the demo working during demand spikes.
const MODELS = (process.env.GEMINI_MODEL || "gemini-3.5-flash,gemini-3.8-flash,gemini-3.5-flash-lite")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
// Errors worth trying the next model for: not found, rate limited, overloaded, timeout.
const RETRYABLE = new Set([404, 408, 429, 500, 503, 504]);

if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// The opening message comes from the server so the front end has no prompt logic.
app.get("/api/start", (_req, res) => res.json({ reply: OPENING_MESSAGE }));

// Body: { history: [{ role: "user" | "model", text: "..." }, ...] }
// The front end sends the whole conversation each time, so the server stays stateless.
app.post("/api/chat", async (req, res) => {
  const history = req.body?.history;
  if (!Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: "history must be a non-empty array" });
  }

  // Gemini expects the conversation to start with a user turn, so we add a
  // hidden "Hi" before Tina's opening message.
  const contents = [
    { role: "user", parts: [{ text: "Hi" }] },
    ...history.map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text) }],
    })),
  ];

  for (const model of MODELS) {
    try {
      const result = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          httpOptions: { timeout: 30000 },
        },
      });
      return res.json({ reply: result.text });
    } catch (err) {
      console.error(`Gemini error (${model}):`, err.status ?? "", err.message.slice(0, 200));
      if (!RETRYABLE.has(err.status) && err.name !== "AbortError") break;
    }
  }
  res.status(502).json({ error: "Tina couldn't respond right now. Please try again." });
});

app.listen(PORT, () => console.log(`Tina backend listening on port ${PORT} (models: ${MODELS.join(" -> ")})`));
