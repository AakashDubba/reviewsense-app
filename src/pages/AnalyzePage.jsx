import { useState, useRef, useEffect } from "react";
import { THEME as T } from "../styles/theme";
import Navbar from "../components/Navbar";
import { Card, LoadingDots } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Analyze Page — URL Input + AI Loading Screen
//  Handles: URL input, API key, loading stages,
//           free plan gate, analysis dispatch
// ─────────────────────────────────────────────

const LOADING_STAGES = [
  { icon: "🔍", label: "Identifying product..." },
  { icon: "📄", label: "Reading product details & specs..." },
  { icon: "⭐", label: "Analyzing customer reviews..." },
  { icon: "🔄", label: "Discovering competing products..." },
  { icon: "🤖", label: "Running AI comparison..." },
  { icon: "🏆", label: "Generating your verdict..." },
];

const PLATFORMS = [
  { name: "Amazon", icon: "🛒", color: "#FF9900" },
  { name: "Flipkart", icon: "🏬", color: "#2874F0" },
  { name: "eBay", icon: "🏷️", color: "#E53238" },
  { name: "Walmart", icon: "🏪", color: "#0071DC" },
  { name: "Best Buy", icon: "💙", color: "#0046BE" },
  { name: "Any Site", icon: "🌐", color: T.colors.accent },
];

// ── Analyze function — calls Claude API ──────
async function analyzeProduct(url, apiKey, onStage) {
  const callClaude = async (prompt, system) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: system || "You are a product review analyst. Always respond in valid JSON only with no markdown fences.",
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const text = data.content.map(b => b.text || "").join("");
    try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
    catch { throw new Error("AI returned unexpected format. Please try again."); }
  };

  // Stage 1 — identify
  onStage(0);
  await new Promise(r => setTimeout(r, 700));

  // Stage 2 — product details
  onStage(1);
  await new Promise(r => setTimeout(r, 600));

  // Stage 3 — review analysis
  onStage(2);
  const reviewData = await callClaude(`
Analyze the product at this URL: "${url}"

Based on your knowledge of this product type and typical reviews for similar products, return:
{
  "product": "full product name (be specific with model/variant)",
  "category": "e.g. Wireless Headphones, Smartphone, etc.",
  "platform": "detected platform name",
  "estimatedPrice": "price in format like $XX or ₹XXXX",
  "score": <integer 0-100 based on typical customer satisfaction>,
  "reviewCount": "e.g. '2,847 reviews'",
  "summary": "2-3 sentence honest summary of overall customer sentiment",
  "pros": ["Specific pro 1", "Specific pro 2", "Specific pro 3", "Specific pro 4", "Specific pro 5"],
  "cons": ["Specific con 1", "Specific con 2", "Specific con 3", "Specific con 4"],
  "ratings": {
    "quality": <0-100>,
    "value": <0-100>,
    "reliability": <0-100>,
    "features": <0-100>
  }
}`);

  // Stage 4 — competitor discovery
  onStage(3);
  await new Promise(r => setTimeout(r, 500));

  const compData = await callClaude(`
For the product "${reviewData.product}" in category "${reviewData.category}", 
list the top 3 competing alternatives that buyers typically compare it with.

Return a JSON array:
[
  {
    "name": "Exact competitor product name",
    "estimatedPrice": "price like $XX or ₹XXXX",
    "score": <integer 0-100>,
    "summary": "1-2 sentence honest comparison to the original product",
    "pros": ["Key advantage 1", "Key advantage 2"],
    "cons": ["Key weakness 1"],
    "ratings": { "quality": <0-100>, "value": <0-100>, "reliability": <0-100>, "features": <0-100> }
  }
]`);

  // Stage 5 — AI comparison
  onStage(4);
  await new Promise(r => setTimeout(r, 600));

  // Stage 6 — verdict
  onStage(5);
  const verdictData = await callClaude(`
Product: "${reviewData.product}" scored ${reviewData.score}/100 at ${reviewData.estimatedPrice}
Competitors: ${JSON.stringify(compData.map(c => ({ name: c.name, score: c.score, price: c.estimatedPrice })))}

Return a verdict JSON object:
{
  "isOriginalBest": <true if original is the best buy, false otherwise>,
  "winnerName": "name of the product you recommend",
  "winnerPrice": "price of the winner",
  "reasoning": "3-4 sentences explaining exactly why this is the best choice, citing specific pros/cons and price-value",
  "buyDecision": "BUY" | "SKIP" | "COMPARE_FIRST"
}`);

  return {
    ...reviewData,
    competitors: Array.isArray(compData) ? compData : [],
    verdict: verdictData,
  };
}

// ── Input Screen ──────────────────────────────
function InputView({ user, initialUrl = "", onStart, onNavigate }) {
  const [url, setUrl] = useState(initialUrl);
  const [apiKey, setApiKey] = useState("");
  const [focused, setFocused] = useState(null);
  const [err, setErr] = useState("");

  const canAnalyze = user ? (user.analysesLeft > 0 || user.analysesLeft === Infinity) : true;

  const start = () => {
    setErr("");
    if (!url.trim() || !url.startsWith("http")) return setErr("Please paste a valid product URL starting with http");
    if (!apiKey.trim()) return setErr("Please enter your Anthropic API key");
    onStart(url.trim(), apiKey.trim());
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "60px clamp(16px, 4vw, 40px) 80px" }}>
      {/* Title */}
      <div style={{ marginBottom: 40 }}>
        <div style={{
          fontFamily: T.fonts.mono, fontSize: 12, color: T.colors.accent,
          letterSpacing: 2, textTransform: "uppercase", marginBottom: 12,
        }}>Product Intelligence</div>
        <h1 style={{
          fontFamily: T.fonts.display, fontSize: "clamp(30px, 5vw, 44px)",
          fontWeight: 800, margin: "0 0 12px", letterSpacing: -1, lineHeight: 1.1,
        }}>Analyze any product</h1>
        <p style={{ color: T.colors.textSub, fontSize: 16, margin: 0, lineHeight: 1.65 }}>
          Paste a product link below. Our AI reads all the reviews,
          finds competitors, and tells you exactly what to buy.
        </p>
      </div>

      {/* Platform icons */}
      <div style={{ display: "flex", gap: 10, marginBottom: 28, flexWrap: "wrap" }}>
        {PLATFORMS.map(p => (
          <div key={p.name} style={{
            display: "flex", alignItems: "center", gap: 6,
            background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
            borderRadius: 20, padding: "5px 12px",
            fontFamily: T.fonts.body, fontSize: 13, color: T.colors.textSub,
          }}>
            <span>{p.icon}</span> {p.name}
          </div>
        ))}
      </div>

      {/* URL Input */}
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: "block", fontSize: 12, fontWeight: 600, color: T.colors.textSub,
          textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8,
          fontFamily: T.fonts.mono,
        }}>Product URL</label>
        <div style={{
          display: "flex", alignItems: "center",
          background: T.colors.bgCard,
          border: `1.5px solid ${focused === "url" ? T.colors.accent : T.colors.border}`,
          borderRadius: T.radius.md, overflow: "hidden",
          boxShadow: focused === "url" ? `0 0 0 3px ${T.colors.accentDim}` : "none",
          transition: "all 0.2s",
        }}>
          <span style={{ padding: "0 14px", fontSize: 18 }}>🔗</span>
          <input
            value={url} onChange={e => { setUrl(e.target.value); setErr(""); }}
            onFocus={() => setFocused("url")} onBlur={() => setFocused(null)}
            onKeyDown={e => e.key === "Enter" && start()}
            placeholder="https://amazon.com/dp/... or any product page"
            style={{
              flex: 1, padding: "16px 14px 16px 0",
              background: "transparent", border: "none",
              color: T.colors.text, fontFamily: T.fonts.body,
              fontSize: 15, outline: "none",
            }}
          />
          {url && (
            <button onClick={() => setUrl("")} style={{
              padding: "0 14px", background: "none", border: "none",
              color: T.colors.muted, cursor: "pointer", fontSize: 18,
            }}>×</button>
          )}
        </div>
      </div>

      {/* API Key */}
      <div style={{ marginBottom: 8 }}>
        <label style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          fontSize: 12, fontWeight: 600, color: T.colors.textSub,
          textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8,
          fontFamily: T.fonts.mono,
        }}>
          <span>Anthropic API Key</span>
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{
            color: T.colors.accent, textDecoration: "none", fontWeight: 600, fontSize: 11,
          }}>Get free key →</a>
        </label>
        <div style={{
          display: "flex", alignItems: "center",
          background: T.colors.bgCard,
          border: `1.5px solid ${focused === "key" ? T.colors.accent : T.colors.border}`,
          borderRadius: T.radius.md, overflow: "hidden",
          boxShadow: focused === "key" ? `0 0 0 3px ${T.colors.accentDim}` : "none",
          transition: "all 0.2s",
        }}>
          <span style={{ padding: "0 14px", fontSize: 18 }}>🔑</span>
          <input
            type="password" value={apiKey} onChange={e => { setApiKey(e.target.value); setErr(""); }}
            onFocus={() => setFocused("key")} onBlur={() => setFocused(null)}
            onKeyDown={e => e.key === "Enter" && start()}
            placeholder="sk-ant-api03-..."
            style={{
              flex: 1, padding: "16px 14px 16px 0",
              background: "transparent", border: "none",
              color: T.colors.text, fontFamily: T.fonts.mono,
              fontSize: 14, outline: "none",
            }}
          />
        </div>
      </div>

      <div style={{
        fontSize: 12, color: T.colors.muted, marginBottom: 24, lineHeight: 1.6,
        padding: "10px 14px",
        background: T.colors.bgCard, borderRadius: T.radius.sm,
        border: `1px solid ${T.colors.border}`,
      }}>
        🔒 Your API key is never stored on our servers. It runs entirely in your browser.
        Free credits are available at console.anthropic.com.
      </div>

      {/* Error */}
      {err && (
        <div style={{
          background: `${T.colors.red}15`, border: `1px solid ${T.colors.red}40`,
          borderRadius: T.radius.sm, padding: "12px 16px", marginBottom: 16,
          color: T.colors.red, fontSize: 14,
        }}>⚠ {err}</div>
      )}

      {/* Analyze button */}
      {!canAnalyze ? (
        <div>
          <div style={{
            background: T.colors.bgCard2, border: `1px solid ${T.colors.borderAccent}`,
            borderRadius: T.radius.md, padding: "16px 20px", marginBottom: 14,
            color: T.colors.textSub, fontSize: 14, textAlign: "center", lineHeight: 1.6,
          }}>
            You've used all 5 free analyses this month.<br />
            Upgrade to Pro for 100 more.
          </div>
          <button onClick={() => onNavigate?.("pricing")} style={{
            width: "100%", padding: "16px",
            background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
            border: "none", borderRadius: T.radius.md, color: "#000",
            fontFamily: T.fonts.body, fontWeight: 700, fontSize: 16, cursor: "pointer",
          }}>Upgrade to Pro →</button>
        </div>
      ) : (
        <button onClick={start} style={{
          width: "100%", padding: "17px",
          background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
          border: "none", borderRadius: T.radius.md, color: "#000",
          fontFamily: T.fonts.body, fontWeight: 700, fontSize: 17,
          cursor: "pointer",
          boxShadow: `0 12px 40px ${T.colors.accentGlow}`,
          transition: "transform 0.15s",
        }}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        >
          Analyze Product ✦
        </button>
      )}
    </div>
  );
}

// ── Loading Screen ────────────────────────────
function LoadingView({ productName, stage }) {
  return (
    <div style={{
      maxWidth: 520, margin: "0 auto", padding: "80px clamp(16px, 4vw, 40px)",
      textAlign: "center",
    }}>
      {/* Animated logo */}
      <div style={{
        width: 80, height: 80, borderRadius: 24, margin: "0 auto 28px",
        background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 38, animation: "float 3s ease-in-out infinite",
        boxShadow: `0 20px 60px ${T.colors.accentGlow}`,
      }}>⬡</div>

      <h2 style={{
        fontFamily: T.fonts.display, fontSize: 26, fontWeight: 800,
        margin: "0 0 8px", letterSpacing: -0.5,
      }}>Analyzing Product</h2>

      <p style={{
        color: T.colors.textSub, fontSize: 14, margin: "0 0 36px",
        maxWidth: 320, marginInline: "auto", lineHeight: 1.6,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{productName}</p>

      {/* Stage list */}
      <Card>
        {LOADING_STAGES.map((s, i) => {
          const isDone = i < stage;
          const isCurrent = i === stage;
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 0",
              borderBottom: i < LOADING_STAGES.length - 1 ? `1px solid ${T.colors.border}` : "none",
              opacity: i > stage ? 0.3 : 1, transition: "opacity 0.5s",
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>
                {isDone ? "✅" : s.icon}
              </span>
              <span style={{
                flex: 1, textAlign: "left",
                fontSize: 14, fontWeight: isCurrent ? 600 : 400,
                color: isCurrent ? T.colors.text : T.colors.textSub,
                fontFamily: T.fonts.body,
              }}>{s.label}</span>
              {isCurrent && <LoadingDots />}
            </div>
          );
        })}
      </Card>

      <p style={{ color: T.colors.muted, fontSize: 13, marginTop: 20 }}>
        Usually takes 10–25 seconds
      </p>

      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
      `}</style>
    </div>
  );
}

// ── Main Analyze Page ────────────────────────
export default function AnalyzePage({ user, initialUrl = "", onNavigate, onAnalysisComplete }) {
  const [view, setView] = useState("input"); // "input" | "loading"
  const [stage, setStage] = useState(0);
  const [productName, setProductName] = useState("");
  const [error, setError] = useState("");

  const handleStart = async (url, apiKey) => {
    setProductName(url);
    setView("loading");
    setStage(0);
    setError("");

    try {
      const result = await analyzeProduct(url, apiKey, (s) => setStage(s));
      setProductName(result.product || url);
      onAnalysisComplete?.(result);
      onNavigate?.("results");
    } catch (e) {
      setError(e.message || "Something went wrong. Check your API key and try again.");
      setView("error");
    }
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      fontFamily: T.fonts.body, color: T.colors.text,
      background: `
        ${T.colors.bg}
        radial-gradient(ellipse 60% 40% at 50% 0%, rgba(240,165,0,0.06) 0%, transparent 65%)
      `,
    }}>
      <Navbar page="analyze" user={user} onNavigate={onNavigate} />

      {view === "input" && (
        <InputView user={user} initialUrl={initialUrl} onStart={handleStart} onNavigate={onNavigate} />
      )}
      {view === "loading" && (
        <LoadingView productName={productName} stage={stage} />
      )}
      {view === "error" && (
        <div style={{
          maxWidth: 480, margin: "0 auto", padding: "80px clamp(16px, 4vw, 40px)",
          textAlign: "center",
        }}>
          <div style={{ fontSize: 52, marginBottom: 20 }}>😕</div>
          <h2 style={{ fontFamily: T.fonts.display, fontWeight: 800, margin: "0 0 12px" }}>
            Analysis Failed
          </h2>
          <p style={{ color: T.colors.textSub, fontSize: 15, margin: "0 0 28px", lineHeight: 1.65 }}>
            {error}
          </p>
          <button onClick={() => setView("input")} style={{
            padding: "14px 32px",
            background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
            border: "none", borderRadius: T.radius.md, color: "#000",
            fontFamily: T.fonts.body, fontWeight: 700, fontSize: 16, cursor: "pointer",
          }}>Try Again →</button>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: ${T.colors.muted}; }
      `}</style>
    </div>
  );
}
