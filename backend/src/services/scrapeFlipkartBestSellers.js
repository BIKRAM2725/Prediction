import axios from "axios";

import * as cheerio from "cheerio";

export const scrapeFlipkartBestSellers =
async (url) => {

   try {

      const { data } =
      await axios.get(url, {

         headers: {

            "User-Agent":
            "Mozilla/5.0"
         }
      });

      const $ = cheerio.load(data);

      const productUrls = [];

      $("a").each((i, el) => {

         const href =
         $(el).attr("href");

         if(
            href &&
            href.includes("/p/")
         ){

            const fullUrl =
            `https://www.flipkart.com${href.split("?")[0]}`;

            productUrls.push(fullUrl);
         }
      });

      return [...new Set(productUrls)];

   } catch (error) {

      console.log(
         error.message
      );

      return [];
   }
};