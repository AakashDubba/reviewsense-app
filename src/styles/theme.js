// ─────────────────────────────────────────────
//  ReviewSense — Design System / Theme
//  Stack: Next.js 14 · Tailwind · CSS-in-JS
// ─────────────────────────────────────────────

export const THEME = {
  colors: {
    // Backgrounds
    bg:        "#08080E",
    bgSurface: "#0F0F1A",
    bgCard:    "#14141F",
    bgCard2:   "#1A1A28",
    bgHover:   "#1F1F30",

    // Accent — warm amber gold (the brand color)
    accent:     "#F0A500",
    accentDim:  "rgba(240,165,0,0.15)",
    accentGlow: "rgba(240,165,0,0.25)",
    accentHover:"#FFB930",

    // Status
    green:  "#25D3A0",
    red:    "#FF5C72",
    blue:   "#4B9EFF",
    yellow: "#F0A500",

    // Typography
    text:    "#EEEEF5",
    textSub: "#9898B8",
    muted:   "#5A5A7A",

    // Borders
    border:      "rgba(255,255,255,0.06)",
    borderAccent:"rgba(240,165,0,0.3)",
  },

  fonts: {
    display: "'Sora', sans-serif",   // headings — geometric, modern
    body:    "'DM Sans', sans-serif", // body — clean readable
    mono:    "'DM Mono', monospace",  // data / scores
  },

  // Google Fonts import string (add to _app.jsx or layout)
  googleFonts: "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap",

  radius: {
    sm: "10px",
    md: "16px",
    lg: "22px",
    xl: "28px",
  },

  shadow: {
    card:   "0 4px 24px rgba(0,0,0,0.4)",
    accent: "0 8px 40px rgba(240,165,0,0.2)",
    glow:   "0 0 60px rgba(240,165,0,0.15)",
  },

  // Reusable CSS snippets
  gradient: {
    accent: "linear-gradient(135deg, #F0A500, #FF6B35)",
    hero:   "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(240,165,0,0.12) 0%, transparent 70%)",
    card:   "linear-gradient(145deg, #14141F, #0F0F1A)",
  },
};

// Pricing plans
export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceId: null,
    analyses: 5,
    features: [
      "5 product analyses / month",
      "Pros & cons breakdown",
      "1 competitor comparison",
      "Basic verdict",
    ],
    cta: "Start Free",
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: 9,
    priceId: "price_pro_monthly", // Replace with real Stripe price ID
    analyses: 100,
    features: [
      "100 analyses / month",
      "Deep AI review analysis",
      "Up to 5 competitor comparisons",
      "Save & share analyses",
      "Priority AI processing",
      "Export to PDF",
    ],
    cta: "Start Pro — $9/mo",
    highlight: true,
  },
  {
    id: "unlimited",
    name: "Unlimited",
    price: 29,
    priceId: "price_unlimited_monthly", // Replace with real Stripe price ID
    analyses: Infinity,
    features: [
      "Unlimited analyses",
      "Everything in Pro",
      "API access",
      "White-label reports",
      "Priority support",
      "Ad-free experience",
    ],
    cta: "Go Unlimited — $29/mo",
    highlight: false,
  },
];
