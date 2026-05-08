import axios from "axios";

import Product from "../models/TrackedProduct.js";

import {
  scrapeAmazonModel
} from "../services/scrapeAmazonModel.js";

export const analyzeProduct =
async (req, res) => {

  try {

    const { url } = req.body;

    if (!url) {

      return res.status(400).json({

        success: false,

        message: "Product URL required"
      });
    }

    // =====================================
    // SCRAPE LIVE PRODUCT
    // =====================================

    const scraped =
      await scrapeAmazonModel(url);

    if (!scraped) {

      return res.status(400).json({

        success: false,

        message: "Scraping failed"
      });
    }

    // =====================================
    // PRODUCT KEY
    // =====================================

    const productKey =
      url
        .split("/dp/")[1]
        ?.split("/")[0];

    // =====================================
    // FIND EXISTING PRODUCT
    // =====================================

    let product =
      await Product.findOne({

        productKey
      });

    // =====================================
    // CREATE PRODUCT IF NOT EXISTS
    // =====================================

    if (!product) {

      product = new Product({

        source: "amazon",

        productKey,

        url,

        history: []
      });
    }

    // =====================================
    // UPDATE PRODUCT DATA
    // =====================================

    product.title =
      scraped.title;

    product.image =
      scraped.image;

    product.currentPrice =
      scraped.currentPrice;

    product.mrp =
      scraped.mrp;

    product.inStock =
      scraped.inStock;

    product.rating =
      scraped.rating;

    product.reviewCount =
      scraped.reviewCount;

    product.brand =
      scraped.brand;

    product.category =
      scraped.category;

    product.seller =
      scraped.seller;

    product.primeDelivery =
      scraped.primeDelivery;

    product.isLightningDeal =
      scraped.isLightningDeal;

    product.limitedStock =
      scraped.limitedStock;

    // =====================================
    // HISTORY LOGIC
    // =====================================

    const latestHistory =
      product.history[
        product.history.length - 1
      ];

    // STORE ONLY IF PRICE CHANGED

    if (

      !latestHistory ||

      latestHistory.price !==
      scraped.currentPrice

    ) {

      product.history.push({

        price:
          scraped.currentPrice,

        checkedAt:
          new Date()
      });
    }

    product.lastChecked =
      new Date();

    // SAVE PRODUCT

    await product.save();

    // =====================================
    // AI PREDICTION
    // =====================================

    const aiResponse =
      await axios.post(

        "http://127.0.0.1:8000/predict",

        {
          product
        }
      );

    // =====================================
    // FINAL RESPONSE
    // =====================================

    return res.json({

      success: true,

      exists: true,

      message:
        "AI analysis generated",

      product,

      ai:
        aiResponse.data
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,

      message:
        error.message
    });
  }
};