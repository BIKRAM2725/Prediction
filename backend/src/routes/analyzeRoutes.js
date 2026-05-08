import express from "express";

import {
  analyzeProduct
} from "../controller/analyzeController.js";

const router = express.Router();

router.post(
  "/analyze",
  analyzeProduct
);

export default router;