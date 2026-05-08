import axios from "axios";

import * as cheerio from "cheerio";

export const scrapeAmazonBestSellers =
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
                href.includes("/dp/")
            ){

                const fullUrl =
                `https://www.amazon.in${href.split("?")[0]}`;

                productUrls.push(fullUrl);
            }
        });

        // REMOVE DUPLICATES
        return [...new Set(productUrls)];

    } catch (error) {

        console.log(
            error.message
        );

        return [];
    }
};