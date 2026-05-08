import axios from "axios";
import * as cheerio from "cheerio";

function safeNumber(value){

    if(!value) return NaN;

    const cleaned =
        String(value)
        .replace(/[₹,]/g, "")
        .trim();

    return Number(cleaned);
}

export const scrapeMyntraProduct =
async (url) => {

    try {

        const { data } =
        await axios.get(url, {

            headers: {

                "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",

                "Accept":
                "text/html,application/xhtml+xml",

                "Accept-Language":
                "en-US,en;q=0.9"
            }
        });

        const $ = cheerio.load(data);

        let title = "";
        let image = "";
        let currentPrice = NaN;
        let mrp = NaN;

        // JSON-LD FIRST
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

                            if(
                                item.name &&
                                !title
                            ){

                                title =
                                    item.name;
                            }

                            if(
                                item.image &&
                                !image
                            ){

                                image =
                                Array.isArray(
                                    item.image
                                )
                                ? item.image[0]
                                : item.image;
                            }

                            if(
                                item.offers?.price &&
                                Number.isNaN(
                                    currentPrice
                                )
                            ){

                                currentPrice =
                                safeNumber(
                                    item.offers.price
                                );
                            }
                        }
                    });
                }

                // OBJECT JSON
                else if(
                    parsed["@type"] ===
                    "Product"
                ){

                    if(parsed.name){

                        title =
                            parsed.name;
                    }

                    if(parsed.image){

                        image =
                        Array.isArray(
                            parsed.image
                        )
                        ? parsed.image[0]
                        : parsed.image;
                    }

                    if(parsed.offers?.price){

                        currentPrice =
                        safeNumber(
                            parsed.offers.price
                        );
                    }
                }

            } catch(err){}
        });

        // FALLBACK TITLE
        if(!title){

            const brand =
                $(".pdp-title")
                .first()
                .text()
                .trim();

            const productName =
                $(".pdp-name")
                .first()
                .text()
                .trim();

            title =
                `${brand} ${productName}`
                .trim();
        }

        // FALLBACK IMAGE
        if(!image){

            image =
                $(".image-grid-image")
                .first()
                .attr("src")
                ||
                $("img")
                .first()
                .attr("src")
                || "";
        }

        // FALLBACK PRICE
        if(
            Number.isNaN(currentPrice)
        ){

            let price =
                $(".pdp-price strong")
                .first()
                .text();

            currentPrice =
                safeNumber(price);
        }

        // MRP
        let mrpText =
            $(".pdp-mrp s")
            .first()
            .text();

        mrp =
            safeNumber(mrpText);

        console.log({
            title,
            image,
            currentPrice,
            mrp
        });

        // VALIDATION
        if(
            !title ||
            Number.isNaN(currentPrice)
        ){

            return null;
        }

        return {

            title,

            image,

            currentPrice,

            mrp:
            Number.isNaN(mrp)
            ? currentPrice
            : mrp,

            inStock: true
        };

    } catch (error) {

        console.log(
            "Myntra Scraping Error:",
            error.message
        );

        return null;
    }
};