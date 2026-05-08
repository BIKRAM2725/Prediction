import express from "express";

import {
   searchOrTrackProduct,
   getSingleProduct
}
from "../controller/productController.js";

import {
   getTrackedProducts
}
from "../controller/getTrackedProducts.js";


import { refreshProduct } from "../controller/productController.js"

const router = express.Router();

// TRACK PRODUCT
router.post(
   "/track",
   searchOrTrackProduct
);

// GET ALL PRODUCTS
router.get(
   "/all",
   getTrackedProducts
);

router.get(
   "/refresh/:id",
   refreshProduct
);

// GET SINGLE PRODUCT
router.get(
   "/:id",
   getSingleProduct
);


export default router;