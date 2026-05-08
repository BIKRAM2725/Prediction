import mongoose from "mongoose";

import dotenv from "dotenv";

import path from "path";

import TrackedProduct from "../models/TrackedProduct.js";

import { extractProductMeta } from "../utils/extractProductMeta.js";

import { scrapeAmazonProduct } from "../services/scrapeAmazonProduct.js";

import { scrapeAmazonBestSellers } from "../services/scrapeAmazonBestSellers.js";

dotenv.config({
  path: path.resolve(".env"),
});
const bestsellerPages = [

    // =========================
    // MOBILES
    // =========================

    // PAGE 1
    "https://www.amazon.in/gp/bestsellers/electronics/1389432031",

    // PAGE 2
    "https://www.amazon.in/gp/bestsellers/electronics/1389432031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // LAPTOPS
    // =========================

    "https://www.amazon.in/gp/bestsellers/computers/1375424031",

    "https://www.amazon.in/gp/bestsellers/computers/1375424031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // HEADPHONES
    // =========================

    "https://www.amazon.in/gp/bestsellers/electronics/1388921031",

    "https://www.amazon.in/gp/bestsellers/electronics/1388921031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // SMART WATCHES
    // =========================

    "https://www.amazon.in/gp/bestsellers/electronics/2563505031",

    "https://www.amazon.in/gp/bestsellers/electronics/2563505031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // TVs
    // =========================

    "https://www.amazon.in/gp/bestsellers/electronics/1389396031",

    "https://www.amazon.in/gp/bestsellers/electronics/1389396031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // AIR CONDITIONERS
    // =========================

    "https://www.amazon.in/gp/bestsellers/appliances/3474656031",

    "https://www.amazon.in/gp/bestsellers/appliances/3474656031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // REFRIGERATORS
    // =========================

    "https://www.amazon.in/gp/bestsellers/appliances/1380365031",

    "https://www.amazon.in/gp/bestsellers/appliances/1380365031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // FANS
    // =========================

    "https://www.amazon.in/gp/bestsellers/appliances/2823465031",

    "https://www.amazon.in/gp/bestsellers/appliances/2823465031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // AIR COOLERS
    // =========================

    "https://www.amazon.in/gp/bestsellers/appliances/2823469031",

    "https://www.amazon.in/gp/bestsellers/appliances/2823469031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // MEN'S CLOTHING
    // =========================

    "https://www.amazon.in/gp/bestsellers/apparel/1968093031",

    "https://www.amazon.in/gp/bestsellers/apparel/1968093031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // WOMEN'S CLOTHING
    // =========================

    "https://www.amazon.in/gp/bestsellers/apparel/1968253031",

    "https://www.amazon.in/gp/bestsellers/apparel/1968253031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // SHOES
    // =========================

    "https://www.amazon.in/gp/bestsellers/shoes/1983518031",

    "https://www.amazon.in/gp/bestsellers/shoes/1983518031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // GAMING
    // =========================

    "https://www.amazon.in/gp/bestsellers/videogames/4092115031",

    "https://www.amazon.in/gp/bestsellers/videogames/4092115031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // TABLETS
    // =========================

    "https://www.amazon.in/gp/bestsellers/computers/1375458031",

    "https://www.amazon.in/gp/bestsellers/computers/1375458031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // KITCHEN APPLIANCES
    // =========================

    "https://www.amazon.in/gp/bestsellers/kitchen/976442031",

    "https://www.amazon.in/gp/bestsellers/kitchen/976442031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // WATER PURIFIERS
    // =========================

    "https://www.amazon.in/gp/bestsellers/kitchen/1380266031",

    "https://www.amazon.in/gp/bestsellers/kitchen/1380266031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // WASHING MACHINES
    // =========================

    "https://www.amazon.in/gp/bestsellers/appliances/1380369031",

    "https://www.amazon.in/gp/bestsellers/appliances/1380369031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // POWER BANKS
    // =========================

    "https://www.amazon.in/gp/bestsellers/electronics/1375454031",

    "https://www.amazon.in/gp/bestsellers/electronics/1375454031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2",



    // =========================
    // BLUETOOTH SPEAKERS
    // =========================

    "https://www.amazon.in/gp/bestsellers/electronics/1389375031",

    "https://www.amazon.in/gp/bestsellers/electronics/1389375031/ref=zg_bs_pg_2?_encoding=UTF8&pg=2"

];

const discoverProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    console.log("MongoDB Connected");

    for (const page of bestsellerPages) {
      console.log(
        `Scraping:
                ${page}`,
      );

      const productUrls = await scrapeAmazonBestSellers(page);

      console.log(
        `Found:
                ${productUrls.length}
                products`,
      );

      for (const url of productUrls) {
        try {
          const meta = extractProductMeta(url);

          if (!meta) {
            continue;
          }

          const { source, productKey } = meta;

          // CHECK EXISTING
          const existing = await TrackedProduct.findOne({
            source,
            productKey,
          });

          if (existing) {
            console.log("Already Exists");

            continue;
          }
          // SCRAPE PRODUCT
          const scrapedData = await scrapeAmazonProduct(url);

          if (!scrapedData) {
            continue;
          }

          // SAVE PRODUCT
          await TrackedProduct.create({
            source,

            productKey,

            url,

            title: scrapedData.title,

            image: scrapedData.image,

            currentPrice: scrapedData.currentPrice,

            mrp: scrapedData.mrp,

            inStock: scrapedData.inStock,

            history: [
              {
                price: scrapedData.currentPrice,

                checkedAt: new Date(),
              },
            ],

            lastChecked: new Date(),
          });

          console.log(
            `Added:
                        ${scrapedData.title}`,
          );
        } catch (error) {
          console.log(error.message);
        }
      }
    }

    console.log("Discovery Complete");

    process.exit();
  } catch (error) {
    console.log(error);

    process.exit(1);
  }
};

discoverProducts();
