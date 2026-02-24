import { useState } from "react";
import { THEME as T } from "../styles/theme";
import Navbar from "../components/Navbar";
import { Card, ScoreRing, ProConList, VerdictBanner, Pill } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Results Page — Full Analysis Display
//  Tabs: Overview · Pros/Cons · Compare · Verdict
// ─────────────────────────────────────────────

const TABS = [
  { id: "overview",  icon: "◈", label: "Overview" },
  { id: "proscons",  icon: "⬡", label: "Pros & Cons" },
  { id: "compare",   icon: "◫", label: "Compare" },
  { id: "verdict",   icon: "◉", label: "Verdict" },
];

function RatingBar({ label, score }) {
  const color = score >= 75 ? T.colors.green : score >= 55 ? T.colors.accent : T.colors.red;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{
        display: "flex", justifyContent: "space-between", marginBottom: 6,
        fontSize: 13, color: T.colors.textSub,
      }}>
        <span>{label}</span>
        <span style={{ fontFamily: T.fonts.mono, color }}>{score}/100</span>
      </div>
      <div style={{ height: 6, background: T.colors.bgCard2, borderRadius: 10 }}>
        <div style={{
          height: "100%", borderRadius: 10, width: `${score}%`,
          background: color,
          transition: "width 1.2s cubic-bezier(0.22,1,0.36,1)",
        }} />
      </div>
    </div>
  );
}

function CompetitorCard({ comp, rank, isWinner }) {
  const scoreColor = comp.score >= 75 ? T.colors.green
    : comp.score >= 55 ? T.colors.accent : T.colors.red;

  return (
    <Card accent={isWinner} style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <ScoreRing score={comp.score} size={68} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
            <Pill text={`#${rank} Alternative`} color={T.colors.muted} size="sm" />
            {isWinner && <Pill text="⬡ AI Recommended" color={T.colors.accent} size="sm" />}
          </div>
          <div style={{
            fontSize: 16, fontWeight: 700, color: T.colors.text,
            marginBottom: 4, lineHeight: 1.3,
          }}>{comp.name}</div>
          <div style={{
            fontFamily: T.fonts.mono, fontSize: 13, color: T.colors.accent,
            marginBottom: 10,
          }}>{comp.estimatedPrice}</div>
          <p style={{ fontSize: 14, color: T.colors.textSub, lineHeight: 1.65, margin: 0 }}>
            {comp.summary}
          </p>

          {/* Mini pros */}
          {comp.pros?.length > 0 && (
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              {comp.pros.slice(0, 2).map((p, i) => (
                <span key={i} style={{
                  background: `${T.colors.green}15`, color: T.colors.green,
                  border: `1px solid ${T.colors.green}30`,
                  borderRadius: 8, padding: "4px 10px", fontSize: 12,
                }}>↑ {p}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rating bars */}
      {comp.ratings && (
        <div style={{
          marginTop: 16, paddingTop: 16,
          borderTop: `1px solid ${T.colors.border}`,
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px",
        }}>
          {Object.entries(comp.ratings).map(([key, val]) => (
            <RatingBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} score={val} />
          ))}
        </div>
      )}
    </Card>
  );
}

export default function ResultsPage({ result, user, onNavigate }) {
  const [tab, setTab] = useState("overview");
  const [saved, setSaved] = useState(false);

  if (!result) {
    return (
      <div style={{
        background: T.colors.bg, minHeight: "100vh",
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", fontFamily: T.fonts.body, color: T.colors.text,
      }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>📭</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>No analysis to show</div>
        <button onClick={() => onNavigate?.("analyze")} style={{
          padding: "13px 28px", background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
          border: "none", borderRadius: T.radius.md, color: "#000",
          fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15, cursor: "pointer",
        }}>Analyze a Product →</button>
      </div>
    );
  }

  const { product, score, summary, pros, cons, competitors = [], verdict, ratings, estimatedPrice, reviewCount, platform } = result;

  const scoreColor = score >= 75 ? T.colors.green : score >= 55 ? T.colors.accent : T.colors.red;
  const allProducts = [
    { name: product, score, estimatedPrice, isOriginal: true },
    ...(competitors || []).map(c => ({ ...c, isOriginal: false })),
  ].sort((a, b) => b.score - a.score);

  const handleSave = () => {
    setSaved(true);
    // In production: POST /api/analyses with result data
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Link copied! Share with anyone.");
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      fontFamily: T.fonts.body, color: T.colors.text,
    }}>
      <Navbar page="results" user={user} onNavigate={onNavigate} />

      {/* ── Product Hero Header ── */}
      <div style={{
        background: `linear-gradient(180deg, ${T.colors.bgSurface} 0%, transparent 100%)`,
        borderBottom: `1px solid ${T.colors.border}`,
        padding: "28px clamp(16px, 5vw, 60px) 0",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          {/* Back + Actions */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: 24, flexWrap: "wrap", gap: 10,
          }}>
            <button onClick={() => onNavigate?.("analyze")} style={{
              background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
              borderRadius: T.radius.sm, color: T.colors.textSub,
              fontFamily: T.fonts.body, fontSize: 14, padding: "8px 16px",
              cursor: "pointer",
            }}>← New Analysis</button>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={handleShare} style={{
                background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
                borderRadius: T.radius.sm, color: T.colors.text,
                fontFamily: T.fonts.body, fontSize: 14, fontWeight: 600,
                padding: "8px 16px", cursor: "pointer",
              }}>Share 🔗</button>
              {user && (
                <button onClick={handleSave} disabled={saved} style={{
                  background: saved ? T.colors.bgCard2 : `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
                  border: "none", borderRadius: T.radius.sm,
                  color: saved ? T.colors.textSub : "#000",
                  fontFamily: T.fonts.body, fontSize: 14, fontWeight: 700,
                  padding: "8px 18px", cursor: saved ? "default" : "pointer",
                }}>{saved ? "✓ Saved" : "Save"}</button>
              )}
            </div>
          </div>

          {/* Product info row */}
          <div style={{
            display: "flex", gap: 20, alignItems: "flex-start",
            marginBottom: 28, flexWrap: "wrap",
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: T.radius.md, flexShrink: 0,
              background: `${T.colors.accent}15`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 34, border: `1px solid ${T.colors.border}`,
            }}>📦</div>

            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{
                fontFamily: T.fonts.display, fontSize: "clamp(18px, 3vw, 26px)",
                fontWeight: 800, margin: "0 0 10px", letterSpacing: -0.5, lineHeight: 1.25,
              }}>{product}</h1>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                {platform && <Pill text={platform} color={T.colors.muted} size="sm" />}
                {estimatedPrice && (
                  <span style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.accent, fontWeight: 500 }}>
                    {estimatedPrice}
                  </span>
                )}
                {reviewCount && <span style={{ fontSize: 13, color: T.colors.muted }}>Based on {reviewCount}</span>}
              </div>
            </div>

            <ScoreRing score={score} size={90} />
          </div>

          {/* Tab bar */}
          <div style={{
            display: "flex", gap: 2, borderBottom: `1px solid ${T.colors.border}`,
            overflowX: "auto", paddingBottom: 0,
          }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: "10px 18px 13px", border: "none", cursor: "pointer",
                background: "transparent",
                color: tab === t.id ? T.colors.text : T.colors.textSub,
                fontFamily: T.fonts.body, fontSize: 14, fontWeight: tab === t.id ? 700 : 400,
                borderBottom: `2.5px solid ${tab === t.id ? T.colors.accent : "transparent"}`,
                marginBottom: -1, whiteSpace: "nowrap",
                display: "flex", alignItems: "center", gap: 7,
                transition: "color 0.2s",
              }}>
                <span style={{ fontSize: 13 }}>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ── */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px clamp(16px, 5vw, 60px) 80px" }}>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Card>
              <div style={{
                fontSize: 12, fontWeight: 700, color: T.colors.accent,
                textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12,
                fontFamily: T.fonts.mono,
              }}>AI Summary</div>
              <p style={{ fontSize: 16, color: T.colors.text, lineHeight: 1.75, margin: 0 }}>{summary}</p>
            </Card>

            {ratings && (
              <Card>
                <div style={{
                  fontSize: 12, fontWeight: 700, color: T.colors.accent,
                  textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20,
                  fontFamily: T.fonts.mono,
                }}>Score Breakdown</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0 32px" }}>
                  {Object.entries(ratings).map(([key, val]) => (
                    <RatingBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} score={val} />
                  ))}
                </div>
              </Card>
            )}

            {/* Quick stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
              {[
                { icon: "✅", n: pros?.length, label: "Pros Found", color: T.colors.green },
                { icon: "⚠️", n: cons?.length, label: "Cons Found", color: T.colors.red },
                { icon: "🔄", n: competitors?.length, label: "Competitors", color: T.colors.blue },
                { icon: "⭐", n: score, label: "Overall Score", color: scoreColor },
              ].map(({ icon, n, label, color }) => (
                <Card key={label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                  <div style={{
                    fontFamily: T.fonts.mono, fontSize: 28, fontWeight: 500,
                    color, marginBottom: 4,
                  }}>{n}</div>
                  <div style={{ fontSize: 12, color: T.colors.textSub }}>{label}</div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* PROS & CONS */}
        {tab === "proscons" && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}>
            <Card>
              <div style={{
                display: "flex", alignItems: "center", gap: 10, marginBottom: 18,
              }}>
                <span style={{ fontSize: 20 }}>✅</span>
                <span style={{ fontFamily: T.fonts.display, fontSize: 18, fontWeight: 800 }}>
                  What Buyers Love
                </span>
                <Pill text={`${pros?.length || 0}`} color={T.colors.green} size="sm" />
              </div>
              <ProConList items={pros || []} type="pro" />
            </Card>

            <Card>
              <div style={{
                display: "flex", alignItems: "center", gap: 10, marginBottom: 18,
              }}>
                <span style={{ fontSize: 20 }}>⚠️</span>
                <span style={{ fontFamily: T.fonts.display, fontSize: 18, fontWeight: 800 }}>
                  Common Complaints
                </span>
                <Pill text={`${cons?.length || 0}`} color={T.colors.red} size="sm" />
              </div>
              <ProConList items={cons || []} type="con" />
            </Card>
          </div>
        )}

        {/* COMPARE */}
        {tab === "compare" && (
          <div>
            {/* Original product */}
            <div style={{ marginBottom: 8 }}>
              <div style={{
                fontSize: 12, fontWeight: 700, color: T.colors.accent,
                textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12,
                fontFamily: T.fonts.mono,
              }}>Your Product</div>
              <Card accent style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <ScoreRing score={score} size={68} />
                  <div style={{ flex: 1 }}>
                    <Pill text="Being Analyzed" color={T.colors.accent} size="sm" />
                    <div style={{ fontSize: 16, fontWeight: 700, margin: "8px 0 4px", lineHeight: 1.3 }}>
                      {product}
                    </div>
                    <div style={{ fontFamily: T.fonts.mono, fontSize: 13, color: T.colors.accent }}>
                      {estimatedPrice}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Competitors */}
            <div style={{
              fontSize: 12, fontWeight: 700, color: T.colors.textSub,
              textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12,
              fontFamily: T.fonts.mono,
            }}>Top Alternatives</div>
            {competitors && competitors.length > 0 ? (
              competitors.map((comp, i) => (
                <CompetitorCard
                  key={i}
                  comp={comp}
                  rank={i + 1}
                  isWinner={!verdict?.isOriginalBest && verdict?.winnerName === comp.name}
                />
              ))
            ) : (
              <Card style={{ textAlign: "center", padding: "40px 20px" }}>
                <div style={{ color: T.colors.textSub, fontSize: 15 }}>
                  No competitors found for this product.
                </div>
              </Card>
            )}
          </div>
        )}

        {/* VERDICT */}
        {tab === "verdict" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {verdict ? (
              <VerdictBanner
                isOriginalBest={verdict.isOriginalBest}
                winnerName={verdict.winnerName}
                reasoning={verdict.reasoning}
              />
            ) : (
              <Card style={{ textAlign: "center", padding: "40px 20px" }}>
                <div style={{ color: T.colors.textSub }}>Verdict not available.</div>
              </Card>
            )}

            {/* Head to head leaderboard */}
            <Card>
              <div style={{
                fontSize: 12, fontWeight: 700, color: T.colors.accent,
                textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20,
                fontFamily: T.fonts.mono,
              }}>Head-to-Head Ranking</div>

              {allProducts.map((p, i) => (
                <div key={i} style={{ marginBottom: 18 }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: 6,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 18 }}>
                        {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
                      </span>
                      <span style={{
                        fontSize: 14,
                        fontWeight: i === 0 ? 700 : 400,
                        color: i === 0 ? T.colors.text : T.colors.textSub,
                        maxWidth: 260, overflow: "hidden",
                        textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>{p.name}</span>
                      {p.isOriginal && <Pill text="Your pick" color={T.colors.muted} size="sm" />}
                    </div>
                    <span style={{
                      fontFamily: T.fonts.mono, fontSize: 15,
                      fontWeight: 700,
                      color: i === 0 ? T.colors.green : T.colors.textSub,
                    }}>{p.score}</span>
                  </div>
                  <div style={{ height: 6, background: T.colors.bgCard2, borderRadius: 10 }}>
                    <div style={{
                      height: "100%", borderRadius: 10,
                      width: `${p.score}%`,
                      background: i === 0
                        ? `linear-gradient(90deg, ${T.colors.accent}, ${T.colors.green})`
                        : T.colors.bgHover,
                      transition: "width 1.2s cubic-bezier(0.22,1,0.36,1)",
                    }} />
                  </div>
                </div>
              ))}
            </Card>

            {/* Decision badge */}
            {verdict?.buyDecision && (
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
                padding: "18px 24px",
                background: verdict.buyDecision === "BUY"
                  ? `${T.colors.green}15`
                  : verdict.buyDecision === "SKIP"
                  ? `${T.colors.red}15`
                  : `${T.colors.accent}15`,
                border: `1.5px solid ${
                  verdict.buyDecision === "BUY" ? T.colors.green
                  : verdict.buyDecision === "SKIP" ? T.colors.red
                  : T.colors.accent
                }50`,
                borderRadius: T.radius.md,
              }}>
                <span style={{ fontSize: 28 }}>
                  {verdict.buyDecision === "BUY" ? "✅" : verdict.buyDecision === "SKIP" ? "🚫" : "🤔"}
                </span>
                <div>
                  <div style={{
                    fontFamily: T.fonts.display, fontWeight: 800, fontSize: 18,
                    color: verdict.buyDecision === "BUY" ? T.colors.green
                      : verdict.buyDecision === "SKIP" ? T.colors.red
                      : T.colors.accent,
                  }}>
                    {verdict.buyDecision === "BUY" ? "Buy This" : verdict.buyDecision === "SKIP" ? "Skip It" : "Compare First"}
                  </div>
                  <div style={{ fontSize: 13, color: T.colors.textSub, marginTop: 2 }}>
                    AI recommendation based on {reviewCount || "reviews"} analyzed
                  </div>
                </div>
              </div>
            )}

            <button onClick={() => onNavigate?.("analyze")} style={{
              width: "100%", padding: "15px",
              background: "transparent",
              border: `1.5px solid ${T.colors.border}`,
              borderRadius: T.radius.md, color: T.colors.text,
              fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15,
              cursor: "pointer", transition: "border-color 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = T.colors.accent}
              onMouseLeave={e => e.currentTarget.style.borderColor = T.colors.border}
            >
              + Analyze Another Product
            </button>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.colors.border}; border-radius: 4px; }
      `}</style>
    </div>
  );
}
