import axios from "axios";
import * as cheerio from "cheerio";

export const scrapeMeeshoProduct =
async (url) => {

    try {

        const { data } =
await axios.get(url, {

    headers: {

        "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",

        "Accept":
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",

        "Accept-Language":
        "en-US,en;q=0.9",

        "Referer":
        "https://www.google.com/",

        "Connection":
        "keep-alive"
    }
});

        const $ = cheerio.load(data);

        let productData = null;

        // FIND ALL JSON-LD
        $('script[type="application/ld+json"]')
        .each((i, el) => {

            try {

                const raw =
                    $(el).html();

                if(!raw) return;

                const parsed =
                    JSON.parse(raw);

                // ARRAY JSON
                if(Array.isArray(parsed)){

                    parsed.forEach(item => {

                        if(
                            item["@type"] ===
                            "Product"
                        ){

                            productData = item;
                        }
                    });
                }

                // OBJECT JSON
                else if(
                    parsed["@type"] ===
                    "Product"
                ){

                    productData = parsed;
                }

            } catch(err){}
        });

        console.log(productData);

        // NOT FOUND
        if(!productData){

            return null;
        }

        const title =
            productData.name || "";

        const image =
            Array.isArray(
                productData.image
            )
            ? productData.image[0]
            : productData.image || "";

        const currentPrice =
            Number(
                productData.offers?.price
            ) || 0;

        const mrp = currentPrice;

        const inStock =
            productData.offers
            ?.availability
            ?.includes("InStock");

        // VALIDATION
        if(
            !title ||
            !currentPrice
        ){

            return null;
        }

        return {

            title,

            image,

            currentPrice,

            mrp,

            inStock
        };

    } catch (error) {

        console.log(
            "Meesho Scraping Error:",
            error.message
        );

        return null;
    }
};