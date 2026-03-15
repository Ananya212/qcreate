/**
 * API routes run in Node (Vite dev server).
 * Image generation via Cloudflare Workers AI (no Gemini/Imagen).
 */
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cwd = process.cwd();
const envPaths = [
  path.resolve(cwd, "../.env"),
  path.resolve(cwd, ".env"),
  path.resolve(__dirname, "../.env"),
];
for (const envPath of envPaths) {
  try {
    if (fs.existsSync(envPath)) {
      const raw = fs.readFileSync(envPath, "utf8");
      const parsed = dotenv.parse(raw);
      Object.assign(process.env, parsed);
      break;
    }
  } catch (_) {}
}

const app = express();
app.use(express.json());

// Dimensions only. No mention of platform or ad type—reduces chance of phone/UI in output.
const AD_CONFIG = {
  "Photo Ad": {
    basePrompt:
      "Create a single image, 1080 by 1080 pixels, square. Standalone visual only. No phone, device, app screen, or logo in the image.",
    width: 1080,
    height: 1080,
    numberOfImages: 1,
  },
  "Carousel Ad": {
    basePrompt:
      "Create an image, 1080 by 1080 pixels, square. Standalone visual only. No phone, device, app screen, or logo in the image.",
    width: 1080,
    height: 1080,
    numberOfImages: 3,
  },
  "Story Ad": {
    basePrompt:
      "Create a single image, 1080 by 1920 pixels, vertical. Standalone visual only. No phone, device, app screen, or logo in the image.",
    width: 1080,
    height: 1920,
    numberOfImages: 1,
  },
};

// Lucid Origin: more prompt-adherent than Phoenix (Cloudflare: "adheres closely to your prompts")
const CLOUDFLARE_IMAGE_MODEL = "@cf/leonardo/lucid-origin";

function getCloudflareConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  return { accountId, token };
}

async function generateOneImage(prompt, width, height, accountId, token) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CLOUDFLARE_IMAGE_MODEL}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      width,
      height,
      num_steps: 30,
      guidance: 8,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    let errMsg = text;
    try {
      const j = JSON.parse(text);
      errMsg = j.errors?.[0]?.message || j.error || text;
    } catch (_) {}
    throw new Error(errMsg || `Cloudflare AI: ${res.status}`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await res.json();
    const base64 = data.result?.image ?? data.image ?? (typeof data.result === "string" ? data.result : null);
    if (base64) return base64;
    throw new Error("No image in response");
  }
  const buf = await res.arrayBuffer();
  const b64 = Buffer.from(buf).toString("base64");
  return b64;
}

app.post("/api/generate", async (req, res) => {
  const { adType, prompt } = req.body;

  const { accountId, token } = getCloudflareConfig();
  if (!accountId || !token) {
    const tried = envPaths.map((p) => p).join(", ");
    return res.status(500).json({
      error:
        "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required. Add a .env file with those two variables. Tried loading from: " +
        tried +
        ". Put .env in the qcreate folder (next to the 'client' folder) or inside the client folder, then restart: npm run dev.",
    });
  }

  if (!adType || !prompt?.trim()) {
    return res.status(400).json({ error: "adType and prompt are required." });
  }

  const config = AD_CONFIG[adType];
  if (!config) {
    return res.status(400).json({ error: "Invalid ad type." });
  }

  const fullPrompt = `${config.basePrompt}\n\nContent to show:\n${prompt.trim()}`;
  const numRequested = config.numberOfImages;

  try {
    const images = [];
    for (let i = 0; i < numRequested; i++) {
      const promptForImage =
        numRequested > 1
          ? `${fullPrompt}\n\nImage ${i + 1} of ${numRequested}: create a distinct, cohesive image for this carousel slot.`
          : fullPrompt;
      const base64 = await generateOneImage(promptForImage, config.width, config.height, accountId, token);
      images.push(`data:image/png;base64,${base64}`);
    }

    if (images.length === 0) {
      return res.status(502).json({ error: "No images returned." });
    }

    res.json({ images });
  } catch (err) {
    console.error("Cloudflare Workers AI image error:", err);
    res.status(502).json({ error: err?.message || "Image generation failed." });
  }
});

export default app;
