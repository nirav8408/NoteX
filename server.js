import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate";

// Serve React build (dist folder from Vite)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "dist")));

app.post("/api/summarize", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text required" });

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GENAI_API_KEY}`,
      },
      body: JSON.stringify({
        prompt: `Summarize this text in 1-2 lines:\n${text}`,
        temperature: 0.3,
      }),
    });

    const textResponse = await response.text();
    let data;
    try {
      data = JSON.parse(textResponse);
    } catch (err) {
      console.error("Failed to parse JSON:", textResponse);
      return res.status(500).json({ error: "Invalid JSON from API", raw: textResponse });
    }

    const summary = data?.candidates?.[0]?.content || "No summary available";
    res.json({ summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Summarization failed" });
  }
});

// Catch-all to serve React frontend
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
