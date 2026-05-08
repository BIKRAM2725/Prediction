import mongoose from "mongoose";

import dotenv from "dotenv";

import path from "path";

import TrackedProduct
from "../models/TrackedProduct.js";

import { extractProductMeta }
from "../utils/extractProductMeta.js";

import { scrapeFlipkartProduct }
from "../services/scrapeFlipkartProduct.js";

import { scrapeFlipkartBestSellers }
from "../services/scrapeFlipkartBestSellers.js";

dotenv.config({
   path: path.resolve(".env")
});

const flipkartPages = [

   // =========================
   // MOBILES
   // =========================

   "https://www.flipkart.com/search?q=best+selling+mobiles",

   "https://www.flipkart.com/search?q=iphone",

   "https://www.flipkart.com/search?q=samsung+mobile",

   "https://www.flipkart.com/search?q=oneplus+mobile",

   "https://www.flipkart.com/search?q=realme+mobile",

   "https://www.flipkart.com/search?q=poco+mobile",

   "https://www.flipkart.com/search?q=vivo+mobile",

   "https://www.flipkart.com/search?q=oppo+mobile",



   // =========================
   // LAPTOPS
   // =========================

   "https://www.flipkart.com/search?q=best+selling+laptops",

   "https://www.flipkart.com/search?q=gaming+laptop",

   "https://www.flipkart.com/search?q=hp+laptop",

   "https://www.flipkart.com/search?q=lenovo+laptop",

   "https://www.flipkart.com/search?q=dell+laptop",

   "https://www.flipkart.com/search?q=asus+laptop",



   // =========================
   // HEADPHONES / AUDIO
   // =========================

   "https://www.flipkart.com/search?q=best+selling+headphones",

   "https://www.flipkart.com/search?q=bluetooth+speaker",

   "https://www.flipkart.com/search?q=earbuds",

   "https://www.flipkart.com/search?q=boat+earbuds",

   "https://www.flipkart.com/search?q=noise+earbuds",



   // =========================
   // SMART WATCHES
   // =========================

   "https://www.flipkart.com/search?q=best+selling+smart+watches",

   "https://www.flipkart.com/search?q=noise+smartwatch",

   "https://www.flipkart.com/search?q=fireboltt+smartwatch",

   "https://www.flipkart.com/search?q=boat+smartwatch",



   // =========================
   // TVs
   // =========================

   "https://www.flipkart.com/search?q=best+selling+tv",

   "https://www.flipkart.com/search?q=smart+tv",

   "https://www.flipkart.com/search?q=4k+tv",



   // =========================
   // AIR CONDITIONERS
   // =========================

   "https://www.flipkart.com/search?q=best+selling+air+conditioner",

   "https://www.flipkart.com/search?q=inverter+ac",

   "https://www.flipkart.com/search?q=split+ac",



   // =========================
   // REFRIGERATORS
   // =========================

   "https://www.flipkart.com/search?q=best+selling+refrigerator",

   "https://www.flipkart.com/search?q=double+door+refrigerator",



   // =========================
   // FANS
   // =========================

   "https://www.flipkart.com/search?q=best+selling+ceiling+fan",

   "https://www.flipkart.com/search?q=bldc+fan",



   // =========================
   // AIR COOLERS
   // =========================

   "https://www.flipkart.com/search?q=air+cooler",

   "https://www.flipkart.com/search?q=desert+cooler",



   // =========================
   // WASHING MACHINES
   // =========================

   "https://www.flipkart.com/search?q=washing+machine",

   "https://www.flipkart.com/search?q=front+load+washing+machine",



   // =========================
   // WATER PURIFIERS
   // =========================

   "https://www.flipkart.com/search?q=water+purifier",

   "https://www.flipkart.com/search?q=ro+water+purifier",



   // =========================
   // POWER BANKS
   // =========================

   "https://www.flipkart.com/search?q=power+bank",

   "https://www.flipkart.com/search?q=20000mah+powerbank",



   // =========================
   // CAMERAS
   // =========================

   "https://www.flipkart.com/search?q=dslr+camera",

   "https://www.flipkart.com/search?q=security+camera",



   // =========================
   // GAMING
   // =========================

   "https://www.flipkart.com/search?q=gaming+mouse",

   "https://www.flipkart.com/search?q=gaming+keyboard",

   "https://www.flipkart.com/search?q=gaming+chair",

   "https://www.flipkart.com/search?q=gaming+monitor",



   // =========================
   // MONITORS
   // =========================

   "https://www.flipkart.com/search?q=monitor",

   "https://www.flipkart.com/search?q=4k+monitor",



   // =========================
   // PRINTERS
   // =========================

   "https://www.flipkart.com/search?q=printer",

   "https://www.flipkart.com/search?q=laser+printer",



   // =========================
   // SHOES
   // =========================

   "https://www.flipkart.com/search?q=best+selling+shoes",

   "https://www.flipkart.com/search?q=sneakers",

   "https://www.flipkart.com/search?q=running+shoes",



   // =========================
   // MEN'S FASHION
   // =========================

   "https://www.flipkart.com/search?q=mens+tshirt",

   "https://www.flipkart.com/search?q=mens+shirt",

   "https://www.flipkart.com/search?q=mens+jeans",



   // =========================
   // WOMEN'S FASHION
   // =========================

   "https://www.flipkart.com/search?q=womens+kurti",

   "https://www.flipkart.com/search?q=womens+saree",

   "https://www.flipkart.com/search?q=womens+top",



   // =========================
   // KITCHEN
   // =========================

   "https://www.flipkart.com/search?q=microwave+oven",

   "https://www.flipkart.com/search?q=induction+cooktop",

   "https://www.flipkart.com/search?q=mixer+grinder"

];
const discoverFlipkartProducts =
async () => {

   try {

      await mongoose.connect(
         process.env.MONGODB_URL
      );

      console.log(
         "MongoDB Connected"
      );

      for(const page of flipkartPages){

         console.log(
            `Scraping:
            ${page}`
         );

         const productUrls =
         await scrapeFlipkartBestSellers(
            page
         );

         console.log(
            `Found:
            ${productUrls.length}
            products`
         );

         for(const url of productUrls){

            try {

               const meta =
               extractProductMeta(url);

               if(!meta){

                  continue;
               }

               const {
                  source,
                  productKey
               } = meta;

               // CHECK EXISTING
               const existing =
               await TrackedProduct.findOne({

                  source,
                  productKey
               });

               if(existing){

                  console.log(
                     "Already Exists"
                  );

                  continue;
               }

               // SCRAPE PRODUCT
               const scrapedData =
               await scrapeFlipkartProduct(
                  url
               );

               if(!scrapedData){

                  continue;
               }

               // SAVE PRODUCT
               await TrackedProduct.create({

                  source,

                  productKey,

                  url,

                  title:
                  scrapedData.title,

                  image:
                  scrapedData.image,

                  currentPrice:
                  scrapedData.currentPrice,

                  mrp:
                  scrapedData.mrp,

                  inStock:
                  scrapedData.inStock,

                  history: [
                     {
                        price:
                        scrapedData.currentPrice,

                        checkedAt:
                        new Date()
                     }
                  ],

                  lastChecked:
                  new Date()
               });

               console.log(
                  `Added:
                  ${scrapedData.title}`
               );

            } catch (error) {

               console.log(
                  error.message
               );
            }
         }
      }

      console.log(
         "Flipkart Discovery Complete"
      );

      process.exit();

   } catch (error) {

      console.log(error);

      process.exit(1);
   }
};

discoverFlipkartProducts();