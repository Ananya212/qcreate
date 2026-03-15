import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY });

const AD_CONFIG = {
  "Photo Ad": {
    basePrompt:
      "Photo ads are single-image ads that appear in users' Instagram feeds. They are a simple yet effective way to showcase products or services and can be used to drive traffic to a website or landing page. Create a single, high-impact image suitable for Instagram feed. Exact output dimensions: 1080 x 1080 pixels (1:1 square).",
    aspectRatio: "1:1",
    numberOfImages: 1,
  },
  "Carousel Ad": {
    basePrompt:
      "Carousel ads allow businesses to showcase multiple images within a single ad unit. Users swipe through the images for a more immersive experience. This format is ideal for telling a sequential story, demonstrating product features, or displaying a range of products. Create a set of cohesive images that work as a carousel. Each image exact dimensions: 1080 x 1080 pixels (1:1 square).",
    aspectRatio: "1:1",
    numberOfImages: 3,
  },
  "Story Ad": {
    basePrompt:
      "Instagram Stories ads are full-screen vertical images that appear between users' stories. They create interactive, immersive experiences and typically see higher engagement. Create a vertical, full-screen story image. Exact output dimensions: 1080 x 1920 pixels (9:16 vertical).",
    aspectRatio: "9:16",
    numberOfImages: 1,
  },
};

app.post("/api/generate", async (req, res) => {
  const { adType, prompt } = req.body;

  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_API_KEY) {
    return res.status(500).json({ error: "GEMINI_API_KEY or GOOGLE_API_KEY is not set." });
  }

  if (!adType || !prompt?.trim()) {
    return res.status(400).json({ error: "adType and prompt are required." });
  }

  const config = AD_CONFIG[adType];
  if (!config) {
    return res.status(400).json({ error: "Invalid ad type." });
  }

  const fullPrompt = `${config.basePrompt}\n\nUser brief:\n${prompt.trim()}`;

  try {
    const response = await ai.models.generateImages({
      model: "gemini-2.5-flash-image",
      prompt: fullPrompt,
      config: {
        numberOfImages: config.numberOfImages,
        aspectRatio: config.aspectRatio,
      },
    });

    const images = (response.generatedImages || []).map((img) => {
      const bytes = img.image?.imageBytes;
      return bytes ? `data:image/png;base64,${bytes}` : null;
    }).filter(Boolean);

    if (images.length === 0) {
      return res.status(502).json({ error: "No images returned from the model." });
    }

    res.json({ images });
  } catch (err) {
    console.error("Gemini image generation error:", err);
    const message = err?.message || "Image generation failed.";
    res.status(502).json({ error: message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`QCreate server running at http://localhost:${PORT}`));
