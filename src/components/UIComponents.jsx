import { THEME as T } from "../styles/theme";

// ─────────────────────────────────────────────
//  Shared UI Components
// ─────────────────────────────────────────────

// Animated circular score ring
export function ScoreRing({ score = 0, size = 80, thickness = 7 }) {
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(score, 100) / 100;
  const color = score >= 75 ? T.colors.green : score >= 50 ? T.colors.accent : T.colors.red;

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={T.colors.bgCard2} strokeWidth={thickness}
        />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={thickness}
          strokeDasharray={`${circ * pct} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <span style={{
          fontFamily: T.fonts.mono, fontWeight: 500,
          fontSize: size * 0.22, color,
        }}>{score}</span>
        <span style={{ fontSize: size * 0.12, color: T.colors.muted }}>/ 100</span>
      </div>
    </div>
  );
}

// Pill badge
export function Pill({ text, color, size = "md" }) {
  const sz = size === "sm"
    ? { fontSize: 11, padding: "3px 9px" }
    : { fontSize: 13, padding: "4px 12px" };
  return (
    <span style={{
      background: `${color}20`, color,
      border: `1px solid ${color}40`,
      borderRadius: 20, fontFamily: T.fonts.body, fontWeight: 600,
      display: "inline-flex", alignItems: "center", gap: 5,
      ...sz,
    }}>{text}</span>
  );
}

// Glass card
export function Card({ children, style = {}, accent = false }) {
  return (
    <div style={{
      background: T.colors.bgCard,
      border: `1px solid ${accent ? T.colors.borderAccent : T.colors.border}`,
      borderRadius: T.radius.lg,
      padding: "20px 22px",
      boxShadow: accent ? T.shadow?.accent : T.shadow?.card,
      ...style,
    }}>{children}</div>
  );
}

// Pro/Con list
export function ProConList({ items = [], type = "pro" }) {
  const color = type === "pro" ? T.colors.green : T.colors.red;
  const icon = type === "pro" ? "↑" : "↓";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{
          display: "flex", gap: 12, alignItems: "flex-start",
          background: `${color}0D`, border: `1px solid ${color}25`,
          borderRadius: T.radius.md, padding: "11px 14px",
          transition: "transform 0.2s",
        }}>
          <span style={{
            fontFamily: T.fonts.mono, fontSize: 13, color,
            marginTop: 1, flexShrink: 0, fontWeight: 700,
          }}>{icon}</span>
          <span style={{
            fontSize: 14, color: T.colors.text, lineHeight: 1.6,
            fontFamily: T.fonts.body,
          }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

// Competitor compare table row
export function CompareRow({ label, original, competitor, better = "none" }) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
      gap: 8, padding: "12px 0",
      borderBottom: `1px solid ${T.colors.border}`,
      alignItems: "center",
    }}>
      <span style={{ fontSize: 13, color: T.colors.textSub, fontFamily: T.fonts.body }}>{label}</span>
      <span style={{
        fontSize: 14, fontFamily: T.fonts.mono, textAlign: "center",
        color: better === "original" ? T.colors.green : T.colors.text, fontWeight: better === "original" ? 600 : 400,
      }}>{original}</span>
      <span style={{
        fontSize: 14, fontFamily: T.fonts.mono, textAlign: "center",
        color: better === "competitor" ? T.colors.green : T.colors.text, fontWeight: better === "competitor" ? 600 : 400,
      }}>{competitor}</span>
    </div>
  );
}

// Verdict banner - the final recommendation
export function VerdictBanner({ isOriginalBest, winnerName, reasoning }) {
  const color = isOriginalBest ? T.colors.green : T.colors.accent;
  return (
    <div style={{
      background: `linear-gradient(135deg, ${color}15, ${color}05)`,
      border: `1.5px solid ${color}50`,
      borderRadius: T.radius.xl, padding: "28px 24px",
      textAlign: "center",
    }}>
      <div style={{ fontSize: 52, marginBottom: 14 }}>
        {isOriginalBest ? "🏆" : "💡"}
      </div>
      <div style={{
        fontFamily: T.fonts.display, fontSize: 22, fontWeight: 800,
        color: T.colors.text, marginBottom: 8, letterSpacing: -0.5,
      }}>
        {isOriginalBest ? "Best in Category" : "Better Option Found"}
      </div>
      <div style={{
        fontFamily: T.fonts.body, fontSize: 15, fontWeight: 700,
        color, marginBottom: 14,
      }}>{winnerName}</div>
      <p style={{
        fontFamily: T.fonts.body, fontSize: 14, color: T.colors.textSub,
        lineHeight: 1.7, margin: 0, maxWidth: 480, marginInline: "auto",
      }}>{reasoning}</p>
    </div>
  );
}

// Section title pattern
export function SectionTitle({ label, title, subtitle }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 56 }}>
      {label && (
        <div style={{
          fontFamily: T.fonts.mono, fontSize: 12, fontWeight: 500,
          color: T.colors.accent, letterSpacing: 2, textTransform: "uppercase",
          marginBottom: 14,
        }}>{label}</div>
      )}
      <h2 style={{
        fontFamily: T.fonts.display, fontSize: "clamp(28px, 4vw, 44px)",
        fontWeight: 800, color: T.colors.text, margin: "0 0 14px",
        letterSpacing: -1, lineHeight: 1.15,
      }}>{title}</h2>
      {subtitle && (
        <p style={{
          fontFamily: T.fonts.body, fontSize: 17, color: T.colors.textSub,
          margin: 0, maxWidth: 560, marginInline: "auto", lineHeight: 1.65,
        }}>{subtitle}</p>
      )}
    </div>
  );
}

// Loading spinner dots
export function LoadingDots({ color }) {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: "50%",
          background: color || T.colors.accent,
          animation: `bounce 1s ${i * 0.18}s infinite`,
          display: "inline-block",
        }} />
      ))}
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`}</style>
    </span>
  );
}
