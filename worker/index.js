/**
 * Cloudflare Worker: image generation API for QCreate (same logic as client/api.js).
 * Set secrets: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN (wrangler secret put).
 */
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

const MODEL = "@cf/leonardo/lucid-origin";

function corsHeaders(origin = "*") {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(), ...headers },
  });
}

async function generateOneImage(prompt, width, height, accountId, token) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL}`;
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
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request.headers.get("Origin") || "*") });
    }

    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/api/generate") {
      return json({ error: "POST /api/generate only" }, 404);
    }

    const accountId = env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const token = env.CLOUDFLARE_API_TOKEN?.trim();
    if (!accountId || !token) {
      return json({
        error: "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be set as Worker secrets (wrangler secret put).",
      }, 500);
    }

    let body;
    try {
      body = await request.json();
    } catch (_) {
      return json({ error: "Invalid JSON" }, 400);
    }

    const { adType, prompt } = body;
    if (!adType || !prompt?.trim()) {
      return json({ error: "adType and prompt are required." }, 400);
    }

    const config = AD_CONFIG[adType];
    if (!config) {
      return json({ error: "Invalid ad type." }, 400);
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
      return json({ images });
    } catch (err) {
      return json({ error: err?.message || "Image generation failed." }, 502);
    }
  },
};
