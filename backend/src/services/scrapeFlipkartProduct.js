import axios from "axios";
import * as cheerio from "cheerio";

function safeNumber(value) {
  if (!value) return NaN;
  const cleaned = String(value).replace(/[₹,]/g, "").trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export const scrapeFlipkartProduct = async (url) => {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      },
    });

    const $ = cheerio.load(data);

    let title = "";
    let image = "";
    let currentPrice = NaN;
    let mrp = NaN;
    let inStock = true;

    // 1) Try JSON-LD first
    const jsonLdScripts = $('script[type="application/ld+json"]').toArray();

    for (const el of jsonLdScripts) {
      const raw = $(el).text().trim();
      if (!raw) continue;

      try {
        const parsed = JSON.parse(raw);

        const items = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of items) {
          if (item && typeof item === "object") {
            if (!title && item.name) title = String(item.name).trim();
            if (!image && item.image) {
              image = Array.isArray(item.image) ? item.image[0] : String(item.image);
            }
            if (!inStock && item.availability) {
              inStock = !String(item.availability).toLowerCase().includes("outofstock");
            }
            if (!currentPrice && item.offers?.price) {
              currentPrice = safeNumber(item.offers.price);
            }
            if (!mrp && item.offers?.highPrice) {
              mrp = safeNumber(item.offers.highPrice);
            }
          }
        }
      } catch {
        // ignore invalid JSON-LD
      }
    }

    // 2) Fallback selectors
    if (!title) {
      title = $(".VU-ZEz").first().text().trim() || $("span.B_NuCI").first().text().trim();
    }

    if (!image) {
      image =
        $('img[alt][src]').first().attr("src") ||
        $("img.DByuf4").first().attr("src") ||
        $("img._53J4C-").first().attr("src") ||
        "";
    }

    if (Number.isNaN(currentPrice)) {
      const priceText =
        $(".Nx9bqj").first().text().trim() ||
        $("div.Nx9bqj").first().text().trim() ||
        $("._30jeq3").first().text().trim();
      currentPrice = safeNumber(priceText);
    }

    if (Number.isNaN(mrp)) {
      const mrpText =
        $(".yRaY8j").first().text().trim() ||
        $("._2rpwqI").first().text().trim();
      mrp = safeNumber(mrpText);
    }

    if (!title || Number.isNaN(currentPrice)) {
      return null;
    }

    return {
      title,
      image,
      currentPrice,
      mrp: Number.isNaN(mrp) ? null : mrp,
      inStock,
    };
  } catch (error) {
    console.log("Flipkart Scraping Error:", error.message);
    return null;
  }
};