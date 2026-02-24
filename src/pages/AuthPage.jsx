import { useState } from "react";
import { THEME as T } from "../styles/theme";
import { Card } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Auth Page — Login / Sign Up
//  Handles: email+password, Google OAuth
//  Profit: gates analysis features behind account
// ─────────────────────────────────────────────

// ── Simulated auth (replace with real NextAuth / Supabase / Firebase) ──
async function mockSignIn(email, password) {
  await new Promise(r => setTimeout(r, 1200));
  if (!email.includes("@")) throw new Error("Invalid email address");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  return { id: "u_01", name: email.split("@")[0], email, plan: "free", analysesLeft: 5 };
}

async function mockSignUp(name, email, password) {
  await new Promise(r => setTimeout(r, 1400));
  if (!email.includes("@")) throw new Error("Invalid email address");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  return { id: "u_01", name, email, plan: "free", analysesLeft: 5 };
}

// ── Input field ──
function Field({ label, type = "text", value, onChange, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontFamily: T.fonts.body, fontSize: 13,
        fontWeight: 600, color: T.colors.textSub, marginBottom: 7,
        textTransform: "uppercase", letterSpacing: 0.5,
      }}>{label}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          width: "100%", padding: "13px 16px",
          background: T.colors.bgSurface,
          border: `1.5px solid ${focused ? T.colors.accent : T.colors.border}`,
          borderRadius: T.radius.md, color: T.colors.text,
          fontFamily: T.fonts.body, fontSize: 15, outline: "none",
          transition: "border-color 0.2s, box-shadow 0.2s",
          boxShadow: focused ? `0 0 0 3px ${T.colors.accentDim}` : "none",
        }}
      />
    </div>
  );
}

export default function AuthPage({ onNavigate, onAuthSuccess }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isSignup = mode === "signup";

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const user = isSignup
        ? await mockSignUp(name, email, password)
        : await mockSignIn(email, password);
      onAuthSuccess?.(user);
      onNavigate?.("dashboard");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    // In production: signIn("google") via NextAuth
    alert("Google OAuth — connect NextAuth.js with Google provider in production.");
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px 16px", fontFamily: T.fonts.body,
      position: "relative", overflow: "hidden",
    }}>
      {/* Background glow */}
      <div style={{
        position: "fixed", width: 500, height: 500, borderRadius: "50%",
        background: `radial-gradient(circle, ${T.colors.accentDim} 0%, transparent 70%)`,
        top: -100, right: -100, pointerEvents: "none",
      }} />
      <div style={{
        position: "fixed", width: 400, height: 400, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(75,158,255,0.06) 0%, transparent 70%)`,
        bottom: -100, left: -100, pointerEvents: "none",
      }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <button onClick={() => onNavigate?.("landing")} style={{
            background: "none", border: "none", cursor: "pointer",
            display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10,
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: 16,
              background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 26, boxShadow: `0 8px 32px ${T.colors.accentGlow}`,
            }}>⬡</div>
            <span style={{
              fontFamily: T.fonts.display, fontWeight: 800, fontSize: 22,
              color: T.colors.text, letterSpacing: -0.5,
            }}>Review<span style={{ color: T.colors.accent }}>Sense</span></span>
          </button>
        </div>

        <Card>
          {/* Tab switcher */}
          <div style={{
            display: "flex", background: T.colors.bgSurface,
            borderRadius: T.radius.sm, padding: 4, marginBottom: 28,
          }}>
            {["signin", "signup"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                flex: 1, padding: "10px", border: "none", cursor: "pointer",
                borderRadius: "8px", fontFamily: T.fonts.body, fontSize: 14, fontWeight: 600,
                background: mode === m ? T.colors.bgCard2 : "transparent",
                color: mode === m ? T.colors.text : T.colors.textSub,
                transition: "all 0.2s",
              }}>
                {m === "signin" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          {/* Google OAuth */}
          <button onClick={handleGoogle} style={{
            width: "100%", padding: "13px", marginBottom: 20,
            background: T.colors.bgSurface,
            border: `1px solid ${T.colors.border}`,
            borderRadius: T.radius.md, color: T.colors.text,
            fontFamily: T.fonts.body, fontSize: 15, fontWeight: 600,
            cursor: "pointer", display: "flex", alignItems: "center",
            justifyContent: "center", gap: 10,
            transition: "border-color 0.2s, background 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.colors.textSub; e.currentTarget.style.background = T.colors.bgCard2; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.colors.border; e.currentTarget.style.background = T.colors.bgSurface; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12, marginBottom: 20,
          }}>
            <div style={{ flex: 1, height: 1, background: T.colors.border }} />
            <span style={{ fontSize: 12, color: T.colors.muted, fontFamily: T.fonts.mono }}>OR</span>
            <div style={{ flex: 1, height: 1, background: T.colors.border }} />
          </div>

          {/* Form */}
          {isSignup && (
            <Field label="Your Name" value={name} onChange={setName} placeholder="Aryan Kumar" />
          )}
          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" />

          {/* Error */}
          {error && (
            <div style={{
              background: `${T.colors.red}15`, border: `1px solid ${T.colors.red}40`,
              borderRadius: T.radius.sm, padding: "11px 14px", marginBottom: 16,
              color: T.colors.red, fontSize: 14, fontFamily: T.fonts.body,
            }}>⚠ {error}</div>
          )}

          {/* Submit */}
          <button onClick={handleSubmit} disabled={loading} style={{
            width: "100%", padding: "15px",
            background: loading ? T.colors.bgCard2 : `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
            border: "none", borderRadius: T.radius.md,
            color: loading ? T.colors.textSub : "#000",
            fontFamily: T.fonts.body, fontWeight: 700, fontSize: 16,
            cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : `0 8px 32px ${T.colors.accentGlow}`,
            transition: "all 0.2s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          }}>
            {loading ? (
              <>
                <span style={{ width: 18, height: 18, border: `2px solid ${T.colors.textSub}`, borderTopColor: T.colors.text, borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                {isSignup ? "Creating account..." : "Signing in..."}
              </>
            ) : (
              isSignup ? "Create Free Account →" : "Sign In →"
            )}
          </button>

          {isSignup && (
            <p style={{
              textAlign: "center", fontSize: 12, color: T.colors.muted,
              marginTop: 14, lineHeight: 1.6,
            }}>
              By signing up, you agree to our{" "}
              <a href="#" style={{ color: T.colors.textSub }}>Terms</a> and{" "}
              <a href="#" style={{ color: T.colors.textSub }}>Privacy Policy</a>.
              No spam, ever.
            </p>
          )}
        </Card>

        {/* Free plan note */}
        <div style={{
          textAlign: "center", marginTop: 20,
          background: T.colors.bgCard, border: `1px solid ${T.colors.border}`,
          borderRadius: T.radius.md, padding: "14px 20px",
        }}>
          <div style={{ fontSize: 13, color: T.colors.textSub }}>
            ✦ Free plan includes <strong style={{ color: T.colors.accent }}>5 analyses/month</strong>.{" "}
            <button onClick={() => onNavigate?.("pricing")} style={{
              background: "none", border: "none", cursor: "pointer",
              color: T.colors.accent, fontFamily: T.fonts.body, fontSize: 13,
              fontWeight: 600, textDecoration: "underline", padding: 0,
            }}>See all plans →</button>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        input::placeholder { color: ${T.colors.muted}; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
