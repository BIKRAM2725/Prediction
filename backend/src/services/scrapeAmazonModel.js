import { getBrowser } from "./browserManager.js";

function cleanPrice(price) {

  if (!price) return null;

  return Number(
    price
      .replace(/[₹,]/g, "")
      .trim()
  );
}

export const scrapeAmazonModel =
async (url) => {

  for (let retry = 0; retry < 3; retry++) {

    let context;

    try {

      const browser =
        await getBrowser();

      context =
        await browser.newContext({

          userAgent:
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36",

          viewport: {
            width: 1366,
            height: 768,
          },

          locale: "en-IN",

          javaScriptEnabled: true,
        });

      const page =
        await context.newPage();

      // BLOCK IMAGES
      await page.route("**/*", (route) => {

        const type =
          route.request().resourceType();

        if (

          type === "image" ||
          type === "font" ||
          type === "media"

        ) {

          route.abort();

        } else {

          route.continue();
        }
      });

      console.log("Opening:", url);

      await page.goto(url, {

        waitUntil: "networkidle",

        timeout: 60000,
      });

      await page.waitForTimeout(5000);

      // CAPTCHA CHECK

      const currentUrl = page.url();

      if (

        currentUrl.includes("captcha") ||
        currentUrl.includes("signin") ||
        currentUrl.includes("errors")

      ) {

        throw new Error(
          "Amazon blocked request"
        );
      }

      // =====================================
      // TITLE
      // =====================================

      const title =
        await page.locator(
          "#productTitle"
        ).first().textContent();

      // =====================================
      // IMAGE
      // =====================================

      let image = "";

      try {

        image =
          await page.locator(
            "#landingImage"
          ).getAttribute("src");

      } catch (error) {}

      // =====================================
      // CURRENT PRICE
      // =====================================

      const selectors = [

        ".priceToPay .a-offscreen",

        "#corePrice_feature_div .a-offscreen",

        ".reinventPricePriceToPayMargin .a-offscreen",

        "#apex_desktop .a-offscreen",

        ".a-price .a-offscreen",

        "span.a-offscreen",
      ];

      let priceText = "";

      for (const selector of selectors) {

        try {

          const el =
            page.locator(selector).first();

          const count =
            await el.count();

          if (count > 0) {

            const text =
              await el.textContent();

            if (

              text &&
              text.includes("₹")

            ) {

              priceText = text;

              break;
            }
          }

        } catch (error) {}
      }

      const currentPrice =
        cleanPrice(priceText);

      // =====================================
      // MRP
      // =====================================

      let mrp = null;

      try {

        const mrpText =
          await page.locator(
            ".a-text-price .a-offscreen"
          ).first().textContent();

        mrp = cleanPrice(mrpText);

      } catch (error) {}

      // =====================================
      // STOCK
      // =====================================

      const pageContent =
        await page.content();

      const inStock =
        !pageContent.includes(
          "Currently unavailable"
        );

      // =====================================
      // RATING
      // =====================================

      let rating = null;

      try {

        const ratingText =
          await page.locator(
            "#acrPopover"
          ).getAttribute("title");

        if (ratingText) {

          rating = parseFloat(
            ratingText.split(" ")[0]
          );
        }

      } catch (error) {}

      // =====================================
      // REVIEW COUNT
      // =====================================

      let reviewCount = null;

      try {

        const reviewText =
          await page.locator(
            "#acrCustomerReviewText"
          ).textContent();

        if (reviewText) {

          reviewCount = Number(
            reviewText.replace(
              /[^0-9]/g,
              ""
            )
          );
        }

      } catch (error) {}

      // =====================================
      // BRAND
      // =====================================

      let brand = null;

      try {

        brand =
          await page.locator(
            "#bylineInfo"
          ).textContent();

      } catch (error) {}

      // =====================================
      // CATEGORY
      // =====================================

      let category = null;

      try {

        category =
          await page.locator(
            "#wayfinding-breadcrumbs_feature_div ul li"
          ).nth(0).textContent();

      } catch (error) {}

      // =====================================
      // SELLER
      // =====================================

      let seller = null;

      try {

        seller =
          await page.locator(
            "#sellerProfileTriggerId"
          ).textContent();

      } catch (error) {}

      // =====================================
      // PRIME DELIVERY
      // =====================================

      let primeDelivery = false;

      try {

        const prime =
          await page.locator(
            ".a-icon-prime"
          ).count();

        primeDelivery = prime > 0;

      } catch (error) {}

      // =====================================
      // LIGHTNING DEAL
      // =====================================

      let isLightningDeal = false;

      try {

        const deal =
          await page.locator(
            ".dealBadge"
          ).count();

        isLightningDeal = deal > 0;

      } catch (error) {}

      // =====================================
      // LIMITED STOCK
      // =====================================

      let limitedStock = false;

      try {

        limitedStock =
          pageContent.includes(
            "Only"
          ) &&
          pageContent.includes(
            "left in stock"
          );

      } catch (error) {}

      // =====================================
      // VALIDATION
      // =====================================

      if (

        !title ||
        !currentPrice ||
        Number.isNaN(currentPrice)

      ) {

        await page.screenshot({

          path: "amazon-error.png",

          fullPage: true,
        });

        throw new Error(
          "Price not found"
        );
      }

      await context.close();

      return {

        title: title?.trim(),

        image,

        currentPrice,

        mrp,

        inStock,

        rating,

        reviewCount,

        brand:
          brand?.trim(),

        category:
          category?.trim(),

        seller:
          seller?.trim(),

        primeDelivery,

        isLightningDeal,

        limitedStock,
      };

    } catch (error) {

      console.log(
        `Retry ${retry + 1}:`,
        error.message
      );

      if (context) {

        await context.close();
      }

      if (retry === 2) {

        return null;
      }
    }
  }
};