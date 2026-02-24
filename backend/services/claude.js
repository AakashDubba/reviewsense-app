// ─────────────────────────────────────────────
//  backend/services/claude.js
//  AI Analysis Service — wraps Anthropic API
//  Used by: /api/analyze, /api/compare routes
// ─────────────────────────────────────────────

const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Core AI call ──────────────────────────────
async function askClaude(prompt, systemPrompt) {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1500,
    system: systemPrompt || "You are a product review analyst. Respond only in valid JSON.",
    messages: [{ role: "user", content: prompt }],
  });

  const text = msg.content.map(b => b.text || "").join("");

  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch {
    throw new Error("Claude returned malformed JSON: " + text.slice(0, 200));
  }
}

// ── Analyze single product ────────────────────
async function analyzeProduct(url, scrapedData = null) {
  const context = scrapedData
    ? `Product title: ${scrapedData.title}\nPrice: ${scrapedData.price}\nRating: ${scrapedData.rating}\nReviews: ${scrapedData.reviews?.slice(0, 30).join(" | ")}`
    : `Product URL: ${url}`;

  return await askClaude(`
${context}

Analyze this product and return:
{
  "product": "full product name with model/variant",
  "category": "product category",
  "platform": "detected platform",
  "estimatedPrice": "price string",
  "score": <0-100 integer>,
  "reviewCount": "e.g. '2,847 reviews'",
  "summary": "2-3 sentence honest summary of customer sentiment",
  "pros": ["5 specific pros from reviews"],
  "cons": ["4 specific cons from reviews"],
  "ratings": {
    "quality": <0-100>,
    "value": <0-100>,
    "reliability": <0-100>,
    "features": <0-100>
  }
}`);
}

// ── Find and analyze competitors ─────────────
async function findCompetitors(productName, category) {
  return await askClaude(`
For the product "${productName}" in category "${category}", 
list the top 3 competing alternatives.

Return JSON array of 3 objects:
[
  {
    "name": "Product Name",
    "estimatedPrice": "price string",
    "score": <0-100>,
    "summary": "1-2 sentence honest comparison",
    "pros": ["key advantage 1", "key advantage 2"],
    "cons": ["key weakness"],
    "ratings": { "quality": <0-100>, "value": <0-100>, "reliability": <0-100>, "features": <0-100> }
  }
]`);
}

// ── Generate final verdict ────────────────────
async function generateVerdict(original, competitors) {
  return await askClaude(`
Original: "${original.product}" scored ${original.score}/100 at ${original.estimatedPrice}
Competitors: ${JSON.stringify(competitors.map(c => ({
  name: c.name, score: c.score, price: c.estimatedPrice
})))}

Return verdict JSON:
{
  "isOriginalBest": <true/false>,
  "winnerName": "best product name",
  "winnerPrice": "winner price",
  "reasoning": "3-4 sentence explanation with specific facts",
  "buyDecision": "BUY" | "SKIP" | "COMPARE_FIRST"
}`);
}

module.exports = { analyzeProduct, findCompetitors, generateVerdict };
