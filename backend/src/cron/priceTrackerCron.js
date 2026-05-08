// import cron from "node-cron";

// import TrackedProduct
// from "../models/TrackedProduct.js";

// import { scrapeAmazonProduct }
// from "../services/scrapeAmazonProduct.js";

// import { scrapeFlipkartProduct }
// from "../services/scrapeFlipkartProduct.js";

// import { scrapeMyntraProduct }
// from "../services/scrapeMyntraProduct.js";

// cron.schedule("0 */6 * * *", async () => {

//     console.log(
//         "Running price tracker cron..."
//     );

//     try {

//         const products =
//             await TrackedProduct.find();

//         for(const product of products){

//             let scrapedData;

//             // AMAZON
//             if(product.source === "amazon"){

//                 scrapedData =
//                 await scrapeAmazonProduct(
//                     product.url
//                 );
//             }

//             // FLIPKART
//             else if(
//                 product.source === "flipkart"
//             ){

//                 scrapedData =
//                 await scrapeFlipkartProduct(
//                     product.url
//                 );
//             }

//             // MYNTRA
//             else if(
//                 product.source === "myntra"
//             ){

//                 scrapedData =
//                 await scrapeMyntraProduct(
//                     product.url
//                 );
//             }

//             // SKIP UNKNOWN
//             else{

//                 continue;
//             }

//             // SCRAPE FAILED
//             if(!scrapedData){

//                 console.log(
//                     `Failed: ${product.title}`
//                 );

//                 continue;
//             }

//             // PRICE CHANGED
//             if(
//                 scrapedData.currentPrice !==
//                 product.currentPrice
//             ){

//                 console.log(
//                     `Price changed for:
//                     ${product.title}`
//                 );

//                 // UPDATE CURRENT PRICE
//                 product.currentPrice =
//                     scrapedData.currentPrice;

//                 // UPDATE MRP
//                 product.mrp =
//                     scrapedData.mrp;

//                 // UPDATE STOCK
//                 product.inStock =
//                     scrapedData.inStock;

//                 // UPDATE LAST CHECKED
//                 product.lastChecked =
//                     new Date();

//                 // ADD HISTORY
//                 product.history.push({

//                     price:
//                     scrapedData.currentPrice,

//                     checkedAt:
//                     new Date()
//                 });

//                 await product.save();
//             }
//         }

//     } catch (error) {

//         console.log(
//             "Cron Error:",
//             error.message
//         );
//     }

// });


import cron from "node-cron";

import TrackedProduct
from "../models/TrackedProduct.js";

import { scrapeAmazonProduct }
from "../services/scrapeAmazonProduct.js";

import { scrapeFlipkartProduct }
from "../services/scrapeFlipkartProduct.js";

import { scrapeMyntraProduct }
from "../services/scrapeMyntraProduct.js";

// EVERY 6 HOURS
cron.schedule("0 */6 * * *", async () => {

  console.log(
    "Running Price Tracker..."
  );

  try {

    const products =
      await TrackedProduct.find();

    for (const product of products) {

      let scrapedData = null;

      // AMAZON
      if (product.source === "amazon") {

        scrapedData =
          await scrapeAmazonProduct(
            product.url
          );
      }

      // FLIPKART
      else if (
        product.source === "flipkart"
      ) {

        scrapedData =
          await scrapeFlipkartProduct(
            product.url
          );
      }

      // MYNTRA
      else if (
        product.source === "myntra"
      ) {

        scrapedData =
          await scrapeMyntraProduct(
            product.url
          );
      }

      if (!scrapedData) {

        console.log(
          "Scraping Failed:",
          product.title
        );

        continue;
      }

      const priceChanged =
        scrapedData.currentPrice !==
        product.currentPrice;

      const mrpChanged =
        scrapedData.mrp !==
        product.mrp;

      const stockChanged =
        scrapedData.inStock !==
        product.inStock;

      // UPDATE
      if (
        priceChanged ||
        mrpChanged ||
        stockChanged
      ) {

        console.log(
          "Price Updated:",
          product.title
        );

        product.currentPrice =
          scrapedData.currentPrice;

        product.mrp =
          scrapedData.mrp;

        product.inStock =
          scrapedData.inStock;

        product.lastChecked =
          new Date();

        if (priceChanged) {

          product.history.push({

            price:
              scrapedData.currentPrice,

            checkedAt:
              new Date(),
          });
        }

        await product.save();
      }

      else {

        product.lastChecked =
          new Date();

        await product.save();
      }

      // DELAY
      await new Promise((resolve) =>
        setTimeout(resolve, 5000)
      );
    }

  } catch (error) {

    console.log(
      "Cron Error:",
      error.message
    );
  }
});