import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/user.js";
import dashboardRoutes from "./routes/dashboard.js";
import productRoutes from "./routes/productRoutes.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api", dashboardRoutes);
app.use("/api/product", productRoutes);
app.use("/api", analyzeRoutes );

app.get("/", (req, res) => {
  res.send("Welcome to our server");
});

export default app;