import { useState } from "react";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import PricingPage from "./pages/PricingPage";
import DashboardPage from "./pages/DashboardPage";
import AnalyzePage from "./pages/AnalyzePage";
import ResultsPage from "./pages/ResultsPage";

// ─────────────────────────────────────────────
//  ReviewSense — Root App Router
//  
//  This is the single entry point. It manages:
//   - Current page / navigation
//   - User session state
//   - Analysis result passing
//
//  In production (Next.js):
//   - Replace this with Next.js file-based routing
//   - pages/index.jsx → Landing
//   - pages/auth.jsx → Auth
//   - pages/dashboard.jsx → Dashboard
//   - pages/pricing.jsx → Pricing
//   - pages/analyze.jsx → Analyze
//   - pages/results/[id].jsx → Results
//   - Use NextAuth.js for auth state
//   - Use Zustand or Context for global state
// ─────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzeUrl, setAnalyzeUrl] = useState("");

  const navigate = (target, params = {}) => {
    if (params.url) setAnalyzeUrl(params.url);
    setPage(target);
    window.scrollTo(0, 0);
  };

  const handleAuth = (userData) => {
    setUser({
      ...userData,
      // Give different limits based on plan
      analysesLeft: userData.plan === "free" ? 2
        : userData.plan === "pro" ? 53
        : Infinity,
    });
  };

  const handleAnalysisComplete = (result) => {
    setAnalysisResult(result);
    // Decrement usage for non-unlimited users
    if (user && user.analysesLeft !== Infinity && user.analysesLeft > 0) {
      setUser(u => ({ ...u, analysesLeft: u.analysesLeft - 1 }));
    }
  };

  return (
    <div style={{ background: "#08080E", minHeight: "100vh" }}>
      {page === "landing" && (
        <LandingPage onNavigate={navigate} user={user} />
      )}
      {page === "auth" && (
        <AuthPage onNavigate={navigate} onAuthSuccess={handleAuth} />
      )}
      {page === "pricing" && (
        <PricingPage onNavigate={navigate} user={user} />
      )}
      {page === "dashboard" && (
        <DashboardPage onNavigate={navigate} user={user} />
      )}
      {page === "analyze" && (
        <AnalyzePage
          onNavigate={navigate}
          user={user}
          initialUrl={analyzeUrl}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}
      {page === "results" && (
        <ResultsPage
          onNavigate={navigate}
          user={user}
          result={analysisResult}
        />
      )}
    </div>
  );
}
