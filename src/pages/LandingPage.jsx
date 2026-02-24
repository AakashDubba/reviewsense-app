import { useState, useEffect } from "react";
import { THEME as T } from "../styles/theme";
import Navbar from "../components/Navbar";
import { Card, SectionTitle, Pill } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Landing Page — ReviewSense Marketing Homepage
//  Sections: Hero → How It Works → Features →
//            Social Proof → Pricing CTA → Footer
// ─────────────────────────────────────────────

const STATS = [
  { value: "2M+", label: "Reviews Analyzed" },
  { value: "98%", label: "Accuracy Rate" },
  { value: "< 20s", label: "Analysis Time" },
  { value: "50+", label: "Platforms Supported" },
];

const FEATURES = [
  {
    icon: "⬡",
    title: "Deep Review Analysis",
    desc: "Our AI reads every single customer review and extracts what actually matters — not just the star rating.",
  },
  {
    icon: "◈",
    title: "Auto Competitor Discovery",
    desc: "Paste one link. We automatically find the top competing products and analyze them too. No manual searching.",
  },
  {
    icon: "◉",
    title: "Clear Verdict",
    desc: "No more decision paralysis. Get a definitive answer: buy this, or here's what's better and exactly why.",
  },
  {
    icon: "⬖",
    title: "Feature Comparison",
    desc: "Side-by-side specs, price-to-value scoring, and weighted feature comparison — all from live data.",
  },
  {
    icon: "◫",
    title: "Save & Share",
    desc: "Save every analysis to your dashboard. Share a link with friends or family before they buy.",
  },
  {
    icon: "◬",
    title: "Any Platform",
    desc: "Amazon, Flipkart, eBay, Walmart, Best Buy, or any product page on the web. We handle all of it.",
  },
];

const STEPS = [
  { n: "01", title: "Paste a link", desc: "Copy any product URL from Amazon, Flipkart, or any store." },
  { n: "02", title: "We analyze", desc: "Our AI reads hundreds of reviews and extracts the real signal." },
  { n: "03", title: "Compare", desc: "We automatically find competing products and run the same analysis." },
  { n: "04", title: "Get your verdict", desc: "Receive a clear buy/skip recommendation with full reasoning." },
];

const TESTIMONIALS = [
  {
    quote: "I was about to buy a $400 headphone. ReviewSense found a $180 alternative with better reviews. Saved me instantly.",
    name: "Aryan K.", role: "Product Designer",
  },
  {
    quote: "Finally an app that doesn't just show me ratings — it tells me WHY people like or dislike something.",
    name: "Priya M.", role: "Marketing Lead",
  },
  {
    quote: "The auto-comparison feature is insane. It found 3 better laptops than the one I had saved.",
    name: "Rahul S.", role: "Software Engineer",
  },
];

export default function LandingPage({ onNavigate }) {
  const [visible, setVisible] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  const handleTry = () => {
    if (url.trim().startsWith("http")) {
      onNavigate?.("analyze", { url });
    } else {
      onNavigate?.("analyze");
    }
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      fontFamily: T.fonts.body, color: T.colors.text,
      overflowX: "hidden",
    }}>
      <Navbar page="landing" onNavigate={onNavigate} />

      {/* ── HERO ── */}
      <section style={{
        position: "relative", minHeight: "90vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "80px clamp(16px, 5vw, 80px) 60px",
        textAlign: "center",
        background: `
          radial-gradient(ellipse 70% 50% at 50% 0%, rgba(240,165,0,0.10) 0%, transparent 65%),
          radial-gradient(ellipse 40% 30% at 80% 80%, rgba(75,158,255,0.05) 0%, transparent 60%)
        `,
      }}>
        {/* Grain overlay */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.025,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          pointerEvents: "none",
        }} />

        <div style={{
          position: "relative", zIndex: 1, maxWidth: 780,
          opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(28px)",
          transition: "all 0.9s cubic-bezier(0.22,1,0.36,1)",
        }}>
          {/* Eyebrow */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: T.colors.bgCard, border: `1px solid ${T.colors.borderAccent}`,
            borderRadius: 20, padding: "6px 16px", marginBottom: 32,
            fontFamily: T.fonts.mono, fontSize: 12, color: T.colors.accent,
            letterSpacing: 1.5, textTransform: "uppercase",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.colors.green, display: "inline-block", animation: "pulse 2s infinite" }} />
            AI-powered product intelligence
          </div>

          {/* Headline */}
          <h1 style={{
            fontFamily: T.fonts.display, fontSize: "clamp(40px, 7vw, 76px)",
            fontWeight: 800, margin: "0 0 24px", lineHeight: 1.08,
            letterSpacing: -2, color: T.colors.text,
          }}>
            Stop guessing.<br />
            <span style={{
              background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Buy with confidence.</span>
          </h1>

          <p style={{
            fontSize: "clamp(16px, 2vw, 20px)", color: T.colors.textSub,
            lineHeight: 1.65, margin: "0 auto 44px", maxWidth: 560,
          }}>
            Paste any product link. ReviewSense reads all the reviews, 
            finds better alternatives, and tells you exactly what to buy — in 20 seconds.
          </p>

          {/* Hero Input */}
          <div style={{
            display: "flex", gap: 10, maxWidth: 560, margin: "0 auto 48px",
            background: T.colors.bgCard, border: `1.5px solid ${T.colors.border}`,
            borderRadius: T.radius.lg, padding: 6,
            boxShadow: `0 0 0 1px ${T.colors.borderAccent}`,
            flexWrap: "wrap",
          }}>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="Paste a product URL to try it now..."
              style={{
                flex: 1, minWidth: 200, background: "transparent", border: "none",
                color: T.colors.text, fontFamily: T.fonts.body, fontSize: 15,
                padding: "10px 14px", outline: "none",
              }}
              onKeyDown={e => e.key === "Enter" && handleTry()}
            />
            <button onClick={handleTry} style={{
              background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
              border: "none", borderRadius: "10px", color: "#000",
              fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15,
              padding: "12px 24px", cursor: "pointer", whiteSpace: "nowrap",
              boxShadow: `0 4px 20px ${T.colors.accentGlow}`,
              transition: "transform 0.15s",
            }}
              onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
              onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
            >
              Analyze Free →
            </button>
          </div>

          {/* Trust badges */}
          <div style={{
            display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap",
          }}>
            {["Amazon", "Flipkart", "eBay", "Walmart", "Best Buy", "+ 45 more"].map(p => (
              <Pill key={p} text={p} color={T.colors.muted} size="sm" />
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{
        borderTop: `1px solid ${T.colors.border}`,
        borderBottom: `1px solid ${T.colors.border}`,
        padding: "32px clamp(16px, 5vw, 80px)",
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: 24, textAlign: "center",
        background: T.colors.bgSurface,
      }}>
        {STATS.map(({ value, label }) => (
          <div key={label}>
            <div style={{
              fontFamily: T.fonts.mono, fontSize: "clamp(26px, 4vw, 36px)",
              fontWeight: 500, color: T.colors.accent, marginBottom: 6,
            }}>{value}</div>
            <div style={{ fontSize: 13, color: T.colors.textSub }}>{label}</div>
          </div>
        ))}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "100px clamp(16px, 5vw, 80px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <SectionTitle
            label="How It Works"
            title="From link to verdict in 4 steps"
            subtitle="No sign-up required to try. Just paste a URL and see the magic."
          />
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 24, position: "relative",
          }}>
            {STEPS.map((step, i) => (
              <div key={i} style={{ position: "relative" }}>
                <Card style={{ height: "100%" }}>
                  <div style={{
                    fontFamily: T.fonts.mono, fontSize: 28, fontWeight: 500,
                    color: T.colors.accent, opacity: 0.5, marginBottom: 14,
                  }}>{step.n}</div>
                  <h3 style={{
                    fontFamily: T.fonts.display, fontSize: 18, fontWeight: 700,
                    color: T.colors.text, margin: "0 0 10px",
                  }}>{step.title}</h3>
                  <p style={{ fontSize: 14, color: T.colors.textSub, lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
                </Card>
                {i < STEPS.length - 1 && (
                  <div style={{
                    position: "absolute", top: "42%", right: -16,
                    color: T.colors.border, fontSize: 24, zIndex: 2,
                    display: "none", // shown via CSS on desktop
                  }}>→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{
        padding: "100px clamp(16px, 5vw, 80px)",
        background: `linear-gradient(180deg, transparent 0%, ${T.colors.bgSurface} 50%, transparent 100%)`,
      }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <SectionTitle
            label="Features"
            title="Everything you need to buy smarter"
          />
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}>
            {FEATURES.map((f, i) => (
              <Card key={i} style={{
                transition: "transform 0.25s, border-color 0.25s",
                cursor: "default",
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = T.colors.borderAccent;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = T.colors.border;
                }}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: T.radius.sm,
                  background: T.colors.accentDim, display: "flex",
                  alignItems: "center", justifyContent: "center",
                  fontSize: 22, color: T.colors.accent, marginBottom: 16,
                }}>{f.icon}</div>
                <h3 style={{
                  fontFamily: T.fonts.display, fontSize: 17, fontWeight: 700,
                  color: T.colors.text, margin: "0 0 8px",
                }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: T.colors.textSub, lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: "100px clamp(16px, 5vw, 80px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <SectionTitle label="Testimonials" title="People are buying smarter" />
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}>
            {TESTIMONIALS.map((t, i) => (
              <Card key={i}>
                <div style={{
                  fontFamily: T.fonts.mono, fontSize: 24, color: T.colors.accent,
                  marginBottom: 14, lineHeight: 1,
                }}>"</div>
                <p style={{
                  fontSize: 15, color: T.colors.text, lineHeight: 1.7,
                  margin: "0 0 18px",
                }}>{t.quote}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: T.fonts.display, fontWeight: 700, fontSize: 15, color: "#000",
                  }}>{t.name[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: T.colors.textSub }}>{t.role}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ── */}
      <section style={{
        padding: "100px clamp(16px, 5vw, 80px)",
        textAlign: "center",
        background: `radial-gradient(ellipse 60% 80% at 50% 50%, rgba(240,165,0,0.08) 0%, transparent 70%)`,
      }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <h2 style={{
            fontFamily: T.fonts.display, fontSize: "clamp(32px, 5vw, 52px)",
            fontWeight: 800, color: T.colors.text, margin: "0 0 18px",
            letterSpacing: -1, lineHeight: 1.1,
          }}>Ready to stop wasting money on the wrong products?</h2>
          <p style={{ fontSize: 17, color: T.colors.textSub, margin: "0 0 36px", lineHeight: 1.65 }}>
            Free to start. No credit card required.
          </p>
          <button onClick={() => onNavigate?.("auth")} style={{
            background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
            border: "none", borderRadius: T.radius.md, color: "#000",
            fontFamily: T.fonts.body, fontWeight: 700, fontSize: 17,
            padding: "16px 40px", cursor: "pointer",
            boxShadow: `0 12px 40px ${T.colors.accentGlow}`,
          }}>
            Start for free →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop: `1px solid ${T.colors.border}`,
        padding: "28px clamp(16px, 5vw, 80px)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
      }}>
        <span style={{ fontFamily: T.fonts.display, fontWeight: 800, fontSize: 16, color: T.colors.text }}>
          Review<span style={{ color: T.colors.accent }}>Sense</span>
        </span>
        <span style={{ fontSize: 13, color: T.colors.muted }}>
          © 2025 ReviewSense. Built for smarter buyers.
        </span>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy", "Terms", "Contact"].map(l => (
            <a key={l} href="#" style={{ fontSize: 13, color: T.colors.muted, textDecoration: "none" }}>{l}</a>
          ))}
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </div>
  );
}
