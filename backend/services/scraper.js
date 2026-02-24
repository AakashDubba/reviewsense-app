// ─────────────────────────────────────────────
//  backend/services/scraper.js
//  Web Scraper — extracts product data from URLs
//  Uses Playwright for JS-rendered pages
//  Handles: Amazon, Flipkart, eBay, generic
// ─────────────────────────────────────────────

const { chromium } = require("playwright");

// ── Detect platform ───────────────────────────
function detectPlatform(url) {
  if (url.includes("amazon.")) return "amazon";
  if (url.includes("flipkart.")) return "flipkart";
  if (url.includes("ebay.")) return "ebay";
  if (url.includes("walmart.")) return "walmart";
  if (url.includes("bestbuy.")) return "bestbuy";
  return "generic";
}

// ── Amazon scraper ────────────────────────────
async function scrapeAmazon(page) {
  return await page.evaluate(() => {
    const title = document.querySelector("#productTitle")?.innerText?.trim();
    const price = document.querySelector(".a-price-whole")?.innerText?.trim()
      || document.querySelector("#priceblock_ourprice")?.innerText?.trim();
    const rating = document.querySelector("#acrPopover")?.title?.trim();
    const reviewCount = document.querySelector("#acrCustomerReviewText")?.innerText?.trim();

    // Scrape up to 20 reviews
    const reviews = Array.from(
      document.querySelectorAll('[data-hook="review-body"] span')
    ).slice(0, 20).map(el => el.innerText?.trim()).filter(Boolean);

    // Specs table
    const specs = {};
    document.querySelectorAll("#productDetails_techSpec_section_1 tr, #technicalSpecifications_section_1 tr")
      .forEach(row => {
        const key = row.querySelector("th")?.innerText?.trim();
        const val = row.querySelector("td")?.innerText?.trim();
        if (key && val) specs[key] = val;
      });

    return { title, price, rating, reviewCount, reviews, specs };
  });
}

// ── Flipkart scraper ──────────────────────────
async function scrapeFlipkart(page) {
  return await page.evaluate(() => {
    const title = document.querySelector(".B_NuCI, ._35KyD6")?.innerText?.trim();
    const price = document.querySelector("._30jeq3._16Jk6d, ._30jeq3")?.innerText?.trim();
    const rating = document.querySelector("._3LWZlK")?.innerText?.trim();
    const reviewCount = document.querySelector("._2_R_DZ span")?.innerText?.trim();

    const reviews = Array.from(
      document.querySelectorAll("._6K-7Co, .t-ZTKy")
    ).slice(0, 20).map(el => el.innerText?.trim()).filter(Boolean);

    const specs = {};
    document.querySelectorAll("._14cfVK tr").forEach(row => {
      const cells = row.querySelectorAll("td");
      if (cells.length >= 2) specs[cells[0].innerText.trim()] = cells[1].innerText.trim();
    });

    return { title, price, rating, reviewCount, reviews, specs };
  });
}

// ── Generic scraper (fallback) ────────────────
async function scrapeGeneric(page) {
  return await page.evaluate(() => {
    // Try common patterns for product pages
    const title =
      document.querySelector('[itemprop="name"]')?.innerText?.trim()
      || document.querySelector("h1")?.innerText?.trim()
      || document.title;

    const price =
      document.querySelector('[itemprop="price"]')?.getAttribute("content")
      || document.querySelector(".price, #price, .product-price")?.innerText?.trim();

    const rating =
      document.querySelector('[itemprop="ratingValue"]')?.getAttribute("content");

    // Grab any review-like content
    const reviews = Array.from(
      document.querySelectorAll(".review-text, .review-body, [class*='review']")
    ).slice(0, 15).map(el => el.innerText?.trim().slice(0, 300)).filter(t => t?.length > 30);

    return { title, price, rating, reviews: reviews || [], specs: {} };
  });
}

// ── Main scrape function ──────────────────────
async function scrapeProduct(url) {
  const platform = detectPlatform(url);

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const context = await browser.newContext({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      viewport: { width: 1280, height: 800 },
    });

    const page = await context.newPage();

    // Block images/fonts to speed up loading
    await page.route("**/*.{png,jpg,jpeg,gif,svg,woff,woff2,ttf}", route => route.abort());

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    let data;
    switch (platform) {
      case "amazon":   data = await scrapeAmazon(page);   break;
      case "flipkart": data = await scrapeFlipkart(page); break;
      default:         data = await scrapeGeneric(page);  break;
    }

    return { ...data, platform, url };
  } finally {
    await browser.close();
  }
}

module.exports = { scrapeProduct, detectPlatform };
