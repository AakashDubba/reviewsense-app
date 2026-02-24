import { useState } from "react";
import { THEME as T, PLANS } from "../styles/theme";
import Navbar from "../components/Navbar";
import { Card, SectionTitle, Pill } from "../components/UIComponents";

// ─────────────────────────────────────────────
//  Pricing Page — 3 Tiers + Profit Strategy
//  Revenue streams:
//   1. Subscriptions (Free / Pro / Unlimited)
//   2. Ad slot on free tier
//   3. API access on Unlimited
// ─────────────────────────────────────────────

const FAQ = [
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel anytime from your dashboard. No questions asked, no hidden fees.",
  },
  {
    q: "How does the free plan work?",
    a: "Free users get 5 full analyses per month. Each analysis includes pros/cons and 1 competitor comparison.",
  },
  {
    q: "What counts as one analysis?",
    a: "One analysis = one product URL scanned. Viewing saved results doesn't count.",
  },
  {
    q: "Do you support Flipkart and Indian platforms?",
    a: "Yes! We support Amazon IN, Flipkart, Meesho, Nykaa, and all major global platforms.",
  },
  {
    q: "Is my API key stored?",
    a: "Never. Your Anthropic API key lives only in your browser session and is never sent to our servers.",
  },
];

function PlanCard({ plan, billing, onSelect }) {
  const price = billing === "yearly" ? Math.round(plan.price * 0.75) : plan.price;
  const isHighlight = plan.highlight;

  return (
    <div style={{
      position: "relative",
      transform: isHighlight ? "scale(1.04)" : "scale(1)",
      transition: "transform 0.3s",
      zIndex: isHighlight ? 2 : 1,
    }}>
      {isHighlight && (
        <div style={{
          position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)",
          background: `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`,
          color: "#000", fontFamily: T.fonts.body, fontWeight: 700,
          fontSize: 12, padding: "5px 16px", borderRadius: 20,
          whiteSpace: "nowrap", zIndex: 3,
          boxShadow: `0 4px 20px ${T.colors.accentGlow}`,
        }}>⬡ Most Popular</div>
      )}

      <Card accent={isHighlight} style={{
        display: "flex", flexDirection: "column", height: "100%",
        background: isHighlight
          ? `linear-gradient(145deg, ${T.colors.bgCard}, ${T.colors.bgCard2})`
          : T.colors.bgCard,
      }}>
        {/* Plan header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{
            fontFamily: T.fonts.mono, fontSize: 12, fontWeight: 500,
            color: T.colors.accent, letterSpacing: 2, textTransform: "uppercase",
            marginBottom: 10,
          }}>{plan.name}</div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{
              fontFamily: T.fonts.display, fontSize: 48, fontWeight: 800,
              color: T.colors.text, letterSpacing: -2,
            }}>${price}</span>
            {plan.price > 0 && (
              <span style={{ fontSize: 15, color: T.colors.textSub }}>/ mo</span>
            )}
          </div>

          {billing === "yearly" && plan.price > 0 && (
            <div style={{ marginTop: 6 }}>
              <Pill text={`Save $${(plan.price - price) * 12}/yr`} color={T.colors.green} size="sm" />
            </div>
          )}

          <div style={{ fontSize: 13, color: T.colors.textSub, marginTop: 10 }}>
            {plan.analyses === Infinity ? "Unlimited analyses" : `${plan.analyses} analyses / month`}
          </div>
        </div>

        {/* Features */}
        <div style={{ flex: 1, marginBottom: 24 }}>
          {plan.features.map((f, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              padding: "8px 0",
              borderTop: i === 0 ? `1px solid ${T.colors.border}` : "none",
              borderBottom: `1px solid ${T.colors.border}`,
            }}>
              <span style={{ color: T.colors.green, fontSize: 14, marginTop: 1, flexShrink: 0 }}>✦</span>
              <span style={{ fontSize: 14, color: T.colors.textSub, lineHeight: 1.5 }}>{f}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button onClick={() => onSelect(plan)} style={{
          width: "100%", padding: "14px",
          background: isHighlight
            ? `linear-gradient(135deg, ${T.colors.accent}, #FF6B35)`
            : T.colors.bgSurface,
          border: `1.5px solid ${isHighlight ? "transparent" : T.colors.border}`,
          borderRadius: T.radius.md, cursor: "pointer",
          fontFamily: T.fonts.body, fontWeight: 700, fontSize: 15,
          color: isHighlight ? "#000" : T.colors.text,
          transition: "all 0.2s",
          boxShadow: isHighlight ? `0 8px 32px ${T.colors.accentGlow}` : "none",
        }}
          onMouseEnter={e => { if (!isHighlight) e.currentTarget.style.borderColor = T.colors.textSub; }}
          onMouseLeave={e => { if (!isHighlight) e.currentTarget.style.borderColor = T.colors.border; }}
        >
          {plan.cta}
        </button>

        {plan.id === "free" && (
          <p style={{
            textAlign: "center", fontSize: 12, color: T.colors.muted,
            marginTop: 10, lineHeight: 1.5,
          }}>
            Ad-supported. No credit card required.
          </p>
        )}
      </Card>
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${T.colors.border}` }}>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", padding: "18px 0", background: "none", border: "none",
        cursor: "pointer", display: "flex", justifyContent: "space-between",
        alignItems: "center", gap: 16, textAlign: "left",
      }}>
        <span style={{ fontFamily: T.fonts.body, fontWeight: 600, fontSize: 15, color: T.colors.text }}>{q}</span>
        <span style={{
          color: T.colors.accent, fontSize: 20, transition: "transform 0.2s",
          transform: open ? "rotate(45deg)" : "rotate(0)",
          flexShrink: 0,
        }}>+</span>
      </button>
      {open && (
        <p style={{
          fontFamily: T.fonts.body, fontSize: 14, color: T.colors.textSub,
          lineHeight: 1.7, paddingBottom: 18, margin: 0,
        }}>{a}</p>
      )}
    </div>
  );
}

export default function PricingPage({ user, onNavigate }) {
  const [billing, setBilling] = useState("monthly"); // "monthly" | "yearly"

  const handleSelect = (plan) => {
    if (plan.id === "free") {
      onNavigate?.(user ? "analyze" : "auth");
    } else {
      if (!user) {
        onNavigate?.("auth");
        return;
      }
      // In production: redirect to Stripe checkout with plan.priceId
      alert(`Stripe Checkout: ${plan.name} plan — $${plan.price}/mo\nIntegrate stripe.redirectToCheckout({ priceId: "${plan.priceId}" })`);
    }
  };

  return (
    <div style={{
      background: T.colors.bg, minHeight: "100vh",
      fontFamily: T.fonts.body, color: T.colors.text,
    }}>
      <Navbar page="pricing" user={user} onNavigate={onNavigate} />

      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "80px clamp(16px, 4vw, 48px) 100px" }}>
        <SectionTitle
          label="Pricing"
          title="Simple, honest pricing"
          subtitle="Start free. Upgrade when you need more. Cancel whenever you want."
        />

        {/* Billing toggle */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: 14, marginBottom: 56,
        }}>
          <span style={{
            fontSize: 14, fontWeight: 600,
            color: billing === "monthly" ? T.colors.text : T.colors.textSub,
          }}>Monthly</span>

          <button onClick={() => setBilling(b => b === "monthly" ? "yearly" : "monthly")} style={{
            width: 50, height: 28, borderRadius: 14,
            background: billing === "yearly" ? T.colors.accent : T.colors.bgCard2,
            border: "none", cursor: "pointer", position: "relative",
            transition: "background 0.3s",
          }}>
            <div style={{
              width: 20, height: 20, borderRadius: "50%", background: "#fff",
              position: "absolute", top: 4,
              left: billing === "yearly" ? 26 : 4,
              transition: "left 0.25s",
            }} />
          </button>

          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              fontSize: 14, fontWeight: 600,
              color: billing === "yearly" ? T.colors.text : T.colors.textSub,
            }}>Yearly</span>
            {billing === "yearly" && <Pill text="25% off" color={T.colors.green} size="sm" />}
          </span>
        </div>

        {/* Plan cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 24, alignItems: "start", marginBottom: 80,
        }}>
          {PLANS.map(plan => (
            <PlanCard key={plan.id} plan={plan} billing={billing} onSelect={handleSelect} />
          ))}
        </div>

        {/* Revenue transparency — builds trust */}
        <Card style={{ marginBottom: 80, textAlign: "center", padding: "28px 32px" }}>
          <div style={{
            fontFamily: T.fonts.mono, fontSize: 12, color: T.colors.accent,
            letterSpacing: 2, textTransform: "uppercase", marginBottom: 14,
          }}>How we keep the lights on</div>
          <p style={{ fontSize: 15, color: T.colors.textSub, lineHeight: 1.7, maxWidth: 600, margin: "0 auto" }}>
            Free users see occasional tasteful ads. Pro and Unlimited users have{" "}
            <strong style={{ color: T.colors.text }}>zero ads, forever</strong>. We never sell your data.
            API credits power the AI analysis — your subscription covers your usage and helps us build more features.
          </p>
        </Card>

        {/* FAQ */}
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <SectionTitle label="FAQ" title="Questions & answers" />
          {FAQ.map((item, i) => (
            <FAQItem key={i} {...item} />
          ))}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
