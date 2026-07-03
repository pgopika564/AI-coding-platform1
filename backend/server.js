import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

app.use(cors());
app.use(express.json());

// 👇 Un AQ... API key inga paste pannu
const API_KEY = "AQ.Ab8RN6KlEfWaRE0kpmyf-AGccUEP4pdxgg9hhTsj2pBv7MjNKg";

const ai = new GoogleGenAI({ apiKey: API_KEY });

app.post("/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.json({ result: "Please type something" });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({
      result: response.text,
    });
  } catch (error) {
    console.error("Bckend Error:",error);
    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});