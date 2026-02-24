import { useState } from "react";
import { THEME as T } from "../styles/theme";
import Navbar from "../components/Navbar";
import { Card, ScoreRing, Pill, SectionTitle } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Dashboard Page — Saved Analyses + Usage
//  Shows: user stats, saved product analyses,
//         upgrade prompt, quick new analysis CTA
// ─────────────────────────────────────────────

const MOCK_ANALYSES = [
  {
    id: "a1",
    product: "boAt Rockerz 450 Pro Bluetooth Headphones",
    url: "https://amazon.in/boat-rockerz-450",
    score: 82,
    pros: 5, cons: 3,
    verdict: "Best Choice",
    date: "Feb 22, 2025",
    platform: "Amazon IN",
    savedAt: "2 hours ago",
  },
  {
    id: "a2",
    product: "Samsung Galaxy M34 5G (6/128GB)",
    url: "https://flipkart.com/samsung-galaxy-m34",
    score: 74,
    pros: 6, cons: 4,
    verdict: "Better Option Available",
    date: "Feb 20, 2025",
    platform: "Flipkart",
    savedAt: "2 days ago",
  },
  {
    id: "a3",
    product: "Prestige Iris 750W Mixer Grinder",
    url: "https://amazon.in/prestige-iris-750w",
    score: 68,
    pros: 4, cons: 5,
    verdict: "Better Option Available",
    date: "Feb 18, 2025",
    platform: "Amazon IN",
    savedAt: "4 days ago",
  },
];

function StatCard({ icon, value, label, sub, color }) {
  return (
    <Card>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{
            fontFamily: T.fonts.mono, fontSize: 32, fontWeight: 500,
            color: color || T.colors.text, marginBottom: 4, letterSpacing: -1,
          }}>{value}</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.colors.textSub }}>{label}</div>
          {sub && <div style={{ fontSize: 12, color: T.colors.muted, marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{
          fontSize: 26, width: 48, height: 48, borderRadius: T.radius.sm,
          background: `${color || T.colors.accent}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>{icon}</div>
      </div>
    </Card>
  );
}

function AnalysisCard({ analysis, onView, onDelete }) {
  const scoreColor = analysis.score >= 75 ? T.colors.green
    : analysis.score >= 55 ? T.colors.accent
    : T.colors.red;

  return (
    <Card style={{ display: "flex", gap: 16, alignItems: "center", padding: "16px 20px" }}>
      {/* Score */}
      <div style={{ flexShrink: 0 }}>
        <ScoreRing score={analysis.score} size={64} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 15, fontWeight: 700, color: T.colors.text,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          marginBottom: 6,
        }}>{analysis.product}</div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
          <Pill text={analysis.platform} color={T.colors.muted} size="sm" />
          <Pill
            text={analysis.verdict}
            color={analysis.verdict === "Best Choice" ? T.colors.green : T.colors.accent}
            size="sm"
          />
        </div>

        <div style={{
          fontSize: 12, color: T.colors.muted, fontFamily: T.fonts.mono,
        }}>
          {analysis.savedAt} · {analysis.pros}↑ pros · {analysis.cons}↓ cons
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
        <button onClick={() => onView(analysis)} style={{
          padding: "8px 16px", background: T.colors.accent,
          border: "none", borderRadius: T.radius.sm, color: "#000",
          fontFamily: T.fonts.body, fontWeight: 700, fontSize: 13,
          cursor: "pointer", whiteSpace: "nowrap",
        }}>View →</button>
        <button onClick={() => onDelete(analysis.id)} style={{
          padding: "6px 16px", background: "transparent",
          border: `1px solid ${T.colors.border}`, borderRadius: T.radius.sm,
          color: T.colors.muted, fontFamily: T.fonts.body, fontSize: 13,
          cursor: "pointer",
        }}>Delete</button>
      </div>
    </Card>
  );
}

export default function DashboardPage({ user, onNavigate }) {
  const [analyses, setAnalyses] = useState(MOCK_ANALYSES);
  const [search, setSearch] = useState("");

  const analysesUsed = user?.plan === "free" ? 3 : user?.plan === "pro" ? 47 : 0;
  const analysesMax = user?.plan === "free" ? 5 : user?.plan === "pro" ? 100 : Infinity;
  const pctUsed = analysesMax === Infinity ? 0 : (analysesUsed / analysesMax) * 100;

  const filtered = analyses.filter(a =>
    a.product.toLowerCase().includes(search.toLowerCase()) ||
    a.platform.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id) => {
    setAnalyses(a => a.filter(x => x.id !== id));
  };

  const handleView = (analysis) => {
    onNavigate?.("results", { fromDashboard: true, analysis });
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      fontFamily: T.fonts.body, color: T.colors.text,
    }}>
      <Navbar page="dashboard" user={user} onNavigate={onNavigate} />

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px clamp(16px, 4vw, 40px) 80px" }}>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "flex-start",
          justifyContent: "space-between", flexWrap: "wrap",
          gap: 16, marginBottom: 36,
        }}>
          <div>
            <h1 style={{
              fontFamily: T.fonts.display, fontSize: 32, fontWeight: 800,
              margin: "0 0 6px", letterSpacing: -1,
            }}>
              Welcome back, {user?.name || "there"} 👋
            </h1>
            <p style={{ color: T.colors.textSub, fontSize: 15, margin: 0 }}>
              Here are your saved product analyses.
            </p>
          </div>
          <button onClick={() => onNavigate?.("analyze")} style={{
            background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
            border: "none", borderRadius: T.radius.md, color: "#000",
            fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15,
            padding: "13px 24px", cursor: "pointer",
            boxShadow: `0 8px 24px ${T.colors.accentGlow}`,
          }}>+ New Analysis</button>
        </div>

        {/* Stats row */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16, marginBottom: 32,
        }}>
          <StatCard icon="📊" value={analyses.length} label="Total Analyses" sub="All time" color={T.colors.accent} />
          <StatCard icon="🏆" value={analyses.filter(a => a.verdict === "Best Choice").length} label="Best Picks Found" color={T.colors.green} />
          <StatCard icon="💡" value={analyses.filter(a => a.verdict !== "Best Choice").length} label="Better Options Found" color={T.colors.blue} />
          <StatCard icon="⚡" value={`${analysesUsed}/${analysesMax === Infinity ? "∞" : analysesMax}`} label="Analyses Used" sub="This month" />
        </div>

        {/* Usage bar (free plan) */}
        {user?.plan === "free" && (
          <Card style={{ marginBottom: 28, padding: "20px 22px" }} accent>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  Free Plan · {analysesMax - analysesUsed} analyses remaining this month
                </div>
                <div style={{ fontSize: 13, color: T.colors.textSub, marginTop: 2 }}>
                  Upgrade to Pro for 100 analyses/month + no ads
                </div>
              </div>
              <button onClick={() => onNavigate?.("pricing")} style={{
                padding: "10px 20px", background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
                border: "none", borderRadius: T.radius.sm, color: "#000",
                fontFamily: T.fonts.body, fontWeight: 700, fontSize: 14,
                cursor: "pointer",
              }}>Upgrade to Pro →</button>
            </div>
            {/* Progress bar */}
            <div style={{ height: 6, background: T.colors.bgCard2, borderRadius: 10 }}>
              <div style={{
                height: "100%", borderRadius: 10, width: `${pctUsed}%`,
                background: pctUsed > 80
                  ? `linear-gradient(90deg, ${T.colors.accent}, ${T.colors.red})`
                  : `linear-gradient(90deg, ${T.colors.accent}, #FF6B35)`,
                transition: "width 1s ease",
              }} />
            </div>
          </Card>
        )}

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 20 }}>
          <span style={{
            position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
            fontSize: 16, color: T.colors.muted,
          }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search your saved analyses..."
            style={{
              width: "100%", padding: "13px 16px 13px 44px",
              background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
              borderRadius: T.radius.md, color: T.colors.text,
              fontFamily: T.fonts.body, fontSize: 15, outline: "none",
            }}
          />
        </div>

        {/* Analyses list */}
        {filtered.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map(a => (
              <AnalysisCard key={a.id} analysis={a} onView={handleView} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>
              {search ? "No results found" : "No analyses yet"}
            </div>
            <div style={{ color: T.colors.textSub, fontSize: 15, marginBottom: 24 }}>
              {search ? "Try a different search term." : "Start by analyzing your first product."}
            </div>
            {!search && (
              <button onClick={() => onNavigate?.("analyze")} style={{
                padding: "13px 28px",
                background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
                border: "none", borderRadius: T.radius.md, color: "#000",
                fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15, cursor: "pointer",
              }}>Analyze your first product →</button>
            )}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: ${T.colors.muted}; }
      `}</style>
    </div>
  );
}
