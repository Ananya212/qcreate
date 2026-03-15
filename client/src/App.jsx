import { useState } from "react";
import Header from "./Header";
import InputBar from "./InputBar";
import PromptForm from "./PromptForm";
import Results from "./Results";
import "./App.css";

const BASE_PROMPTS = {
  "Photo Ad":
    "Photo ads are single-image ads that appear in users' Instagram feeds. They are a simple yet effective way to showcase products or services and can be used to drive traffic to a website or landing page. Create a single, high-impact image. Exact dimensions: 1080 × 1080 pixels (1:1 square).",
  "Carousel Ad":
    "Carousel ads let businesses showcase multiple images in one ad; users swipe through for a more immersive experience. Ideal for a sequential story, product features, or a range of products. Create a set of cohesive carousel images. Each image: 1080 × 1080 pixels (1:1 square).",
  "Story Ad":
    "Instagram Stories ads are full-screen vertical images that appear between users' stories. They create interactive, immersive experiences and often see higher engagement. Create a vertical story image. Exact dimensions: 1080 × 1920 pixels (9:16).",
};

const GUIDED_QUESTIONS = [
  {
    id: "company",
    label: "Tell us about your company or brand",
    placeholder: "e.g. A sustainable skincare brand focused on natural ingredients",
  },
  {
    id: "product",
    label: "What product or service are you promoting?",
    placeholder: "e.g. New hydrating serum launch",
  },
  {
    id: "audience",
    label: "Who is your target audience or what mood do you want?",
    placeholder: "e.g. Young professionals, calm and premium",
  },
  {
    id: "message",
    label: "Key message or call-to-action",
    placeholder: "e.g. Shop now, limited time offer",
  },
  {
    id: "style",
    label: "Visual style preference",
    placeholder: "e.g. Minimal, bold colors, lifestyle shots, product-focused",
  },
];

function buildPrompt(answers, adType) {
  const base = BASE_PROMPTS[adType];
  const parts = [base, "", "User brief:"];
  GUIDED_QUESTIONS.forEach((q) => {
    const value = (answers[q.id] || "").trim();
    if (value) parts.push(`${q.label}: ${value}`);
  });
  return parts.join("\n");
}

const AD_TYPES = ["Photo Ad", "Carousel Ad", "Story Ad"];

export default function App() {
  const [adType, setAdType] = useState(null);
  const [answers, setAnswers] = useState({});
  const [generatedImages, setGeneratedImages] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    const prompt = buildPrompt(answers, adType);
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setGeneratedImages(null);
    try {
      const apiBase = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiBase}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adType, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setGeneratedImages(data.images || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header />
      <main className="main">
        <section className="hero">
          <h1 className="hero-title">
            Your ideas, <span className="hero-underline">better creatives</span>
          </h1>
          <p className="hero-subtitle">
            Create Instagram ad images in seconds with AI—guided prompts, no guessing.
          </p>
        </section>

        <div className="tool-card">
          <InputBar
            adType={adType}
            onAdTypeChange={(type) => {
              setAdType(type);
              setGeneratedImages(null);
              setError(null);
            }}
          />
          {adType && (
            <>
              <div className="prefilled-section">
                <span className="prefilled-label">Context (included in your prompt)</span>
                <p className="prefilled-text">{BASE_PROMPTS[adType]}</p>
              </div>
              <PromptForm
                questions={GUIDED_QUESTIONS}
                answers={answers}
                onAnswersChange={setAnswers}
              />
              <div className="actions">
                <button
                  className="btn-primary"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  {loading ? "Creating…" : "Create images"}
                </button>
              </div>
            </>
          )}
        </div>

        {(error || generatedImages?.length) && (
          <Results
            error={error}
            images={generatedImages}
            loading={loading}
          />
        )}
      </main>
    </div>
  );
}

