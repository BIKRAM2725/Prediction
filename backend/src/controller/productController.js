import TrackedProduct from "../models/TrackedProduct.js";

import { extractProductMeta } from "../utils/extractProductMeta.js";

import { scrapeAmazonProduct } from "../services/scrapeAmazonProduct.js";

import { scrapeFlipkartProduct } from "../services/scrapeFlipkartProduct.js";

import { scrapeMyntraProduct } from "../services/scrapeMyntraProduct.js";

import { scrapeAjioProduct } from "../services/scrapeAjioProduct.js";

import { scrapeMeeshoProduct } from "../services/scrapeMeeshoProduct.js";

const scrapeProduct = async (source, url) => {
  if (source === "amazon") {
    return await scrapeAmazonProduct(url);
  } else if (source === "flipkart") {
    return await scrapeFlipkartProduct(url);
  } else if (source === "myntra") {
    return await scrapeMyntraProduct(url);
  } else if (source === "ajio") {
    return await scrapeAjioProduct(url);
  } else if (source === "meesho") {
    return await scrapeMeeshoProduct(url);
  }

  return null;
};

export const searchOrTrackProduct = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "Product URL is required",
      });
    }

    const meta = extractProductMeta(url);

    if (!meta) {
      return res.status(400).json({
        success: false,
        message: "Invalid product URL",
      });
    }

    const { source, productKey } = meta;

    // First scrape realtime data
    const scrapedData = await scrapeProduct(source, url);

    if (!scrapedData) {
      return res.status(500).json({
        success: false,
        message: "Failed to scrape product",
      });
    }

    const newPrice = Number(scrapedData.currentPrice);

    // Check database
    let product = await TrackedProduct.findOne({
      source,
      productKey,
    });

    // If product exists, update only if needed
    if (product) {
      const lastHistoryPrice =
        product.history.length > 0
          ? Number(product.history[product.history.length - 1].price)
          : Number(product.currentPrice);

      const priceChanged = lastHistoryPrice !== newPrice;

      product.title = scrapedData.title;
      product.image = scrapedData.image;
      product.currentPrice = newPrice;
      product.mrp = scrapedData.mrp;
      product.inStock = scrapedData.inStock;
      product.lastChecked = new Date();

      // Push history only when price changes
      if (priceChanged) {
        product.history.push({
          price: newPrice,
          checkedAt: new Date(),
        });
      }

      await product.save();

      return res.status(200).json({
        success: true,
        exists: true,
        message: priceChanged ? "Price updated" : "Latest price fetched",
        product,
      });
    }

    // Create new product
    product = await TrackedProduct.create({
      source,
      productKey,
      url,
      title: scrapedData.title,
      image: scrapedData.image,
      currentPrice: newPrice,
      mrp: scrapedData.mrp,
      inStock: scrapedData.inStock,
      history: [
        {
          price: newPrice,
          checkedAt: new Date(),
        },
      ],
      lastChecked: new Date(),
    });

    return res.status(201).json({
      success: true,
      exists: false,
      message: "New product tracked",
      product,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const product = await TrackedProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const refreshProduct = async (req, res) => {
  try {
    const product = await TrackedProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const scrapedData = await scrapeProduct(product.source, product.url);

    if (!scrapedData) {
      return res.status(500).json({
        success: false,
        message: "Failed to refresh product",
      });
    }

    const newPrice = Number(scrapedData.currentPrice);

    // LAST HISTORY PRICE
    const lastHistoryPrice =
      product.history.length > 0
        ? Number(product.history[product.history.length - 1].price)
        : Number(product.currentPrice);

    // CHECK CHANGE
    const priceChanged = lastHistoryPrice !== newPrice;

    product.title = scrapedData.title;
    product.image = scrapedData.image;
    product.currentPrice = newPrice;
    product.mrp = scrapedData.mrp;
    product.inStock = scrapedData.inStock;
    product.lastChecked = new Date();

    // Push history only when price changes
    if (priceChanged) {
      product.history.push({
        price: newPrice,
        checkedAt: new Date(),
      });
    }

    await product.save();

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
