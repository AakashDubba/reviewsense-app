import { useState } from "react";
import { THEME as T } from "../styles/theme";

// ─── Navbar ──────────────────────────────────────────────
// Shared navigation bar used on every page.
// Props:
//   page: "landing" | "dashboard" | "analyze" | "pricing" | "auth"
//   user: null | { name, email, plan, analysesLeft }
//   onNavigate: fn(page)

export default function Navbar({ page = "landing", user = null, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (p) => { setMenuOpen(false); onNavigate?.(p); };

  const links = user
    ? [
        { label: "Analyze", page: "analyze" },
        { label: "Dashboard", page: "dashboard" },
        { label: "Pricing", page: "pricing" },
      ]
    : [
        { label: "Features", page: "features" },
        { label: "Pricing", page: "pricing" },
        { label: "How it works", page: "how" },
      ];

  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(8,8,14,0.85)", backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${T.colors.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 clamp(16px, 4vw, 48px)", height: 64,
      }}>
        {/* Logo */}
        <button onClick={() => nav("landing")} style={{
          display: "flex", alignItems: "center", gap: 10,
          background: "none", border: "none", cursor: "pointer", padding: 0,
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: T.colors.gradient?.accent || T.colors.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, boxShadow: T.colors.accentGlow,
          }}>⬡</div>
          <span style={{
            fontFamily: T.fonts.display, fontWeight: 800, fontSize: 19,
            color: T.colors.text, letterSpacing: -0.5,
          }}>Review<span style={{ color: T.colors.accent }}>Sense</span></span>
        </button>

        {/* Desktop links */}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          "@media(maxWidth:640px)": { display: "none" },
        }}>
          {links.map(l => (
            <button key={l.page} onClick={() => nav(l.page)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: page === l.page ? T.colors.text : T.colors.textSub,
              fontFamily: T.fonts.body, fontSize: 14, fontWeight: 500,
              padding: "8px 14px", borderRadius: T.radius.sm,
              background: page === l.page ? T.colors.bgCard : "transparent",
              transition: "all 0.2s",
            }}>{l.label}</button>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {user ? (
            <>
              {/* Usage pill */}
              <div style={{
                background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
                borderRadius: 20, padding: "5px 12px", fontSize: 12,
                color: T.colors.textSub, fontFamily: T.fonts.mono,
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <span style={{
                  width: 7, height: 7, borderRadius: "50%",
                  background: user.analysesLeft > 0 ? T.colors.green : T.colors.red,
                  display: "inline-block",
                }} />
                {user.analysesLeft === Infinity ? "∞" : user.analysesLeft} left
              </div>

              {/* Avatar */}
              <div style={{
                width: 34, height: 34, borderRadius: "50%",
                background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: T.fonts.display, fontWeight: 700, fontSize: 14,
                color: "#fff", cursor: "pointer",
              }}>
                {(user.name || user.email || "U")[0].toUpperCase()}
              </div>
            </>
          ) : (
            <>
              <button onClick={() => nav("auth")} style={{
                background: "none", border: "none", cursor: "pointer",
                color: T.colors.textSub, fontFamily: T.fonts.body,
                fontSize: 14, fontWeight: 500, padding: "8px 14px",
              }}>Sign in</button>
              <button onClick={() => nav("auth")} style={{
                background: T.colors.accent, border: "none", cursor: "pointer",
                color: "#000", fontFamily: T.fonts.body, fontWeight: 700,
                fontSize: 14, padding: "9px 20px", borderRadius: T.radius.sm,
                transition: "opacity 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >Get Started Free</button>
            </>
          )}
        </div>
      </nav>

      {/* Spacer */}
      <div style={{ height: 64 }} />
    </>
  );
}
