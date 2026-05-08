import { getBrowser }
from "./browserManager.js";

function cleanPrice(price) {

  if (!price) return null;

  return Number(

    price
      .replace(/[₹,]/g, "")
      .trim()
  );
}

export const scrapeAmazonProduct =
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

      // WAIT MORE
      await page.waitForTimeout(5000);

      // CAPTCHA CHECK
      const currentUrl = page.url();

      if (

        currentUrl.includes("captcha") ||
        currentUrl.includes("errors") ||
        currentUrl.includes("signin")

      ) {

        throw new Error(
          "Amazon blocked request"
        );
      }

      // TITLE
      const title =
        await page.locator(
          "#productTitle"
        ).first().textContent();

      // IMAGE
      let image = "";

      try {

        image =
          await page.locator(
            "#landingImage"
          ).getAttribute("src");

      } catch (error) {}

      // -----------------------------------
      // PRICE SELECTORS
      // -----------------------------------

      const selectors = [

        // CURRENT AMAZON
        ".priceToPay .a-offscreen",

        // BUYBOX
        "#corePrice_feature_div .a-offscreen",

        // SALE PRICE
        ".reinventPricePriceToPayMargin .a-offscreen",

        // APEX
        "#apex_desktop .a-offscreen",

        // WHOLE PRICE
        ".a-price .a-offscreen",

        // FALLBACK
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

            console.log(
              "Selector:",
              selector,
              "Value:",
              text
            );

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

      // -----------------------------------
      // CLEAN PRICE
      // -----------------------------------

      const currentPrice =
        cleanPrice(priceText);

      // -----------------------------------
      // MRP
      // -----------------------------------

      let mrp = null;

      try {

        const mrpText =
          await page.locator(
            ".a-text-price .a-offscreen"
          ).first().textContent();

        mrp = cleanPrice(mrpText);

      } catch (error) {}

      // -----------------------------------
      // STOCK
      // -----------------------------------

      const pageContent =
        await page.content();

      const inStock =
        !pageContent.includes(
          "Currently unavailable"
        );

      // DEBUG
      console.log({

        title,
        currentPrice,
        mrp,
      });

      // VALIDATION
      if (

        !title ||
        !currentPrice ||
        Number.isNaN(currentPrice)

      ) {

        // SAVE HTML DEBUG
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

        title: title.trim(),

        image,

        currentPrice,

        mrp,

        inStock,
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