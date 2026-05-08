import app from "./src/app.js";
import dotenv from "dotenv";
import { DataBase } from "./src/routes/db.js";
import "./src/cron/priceTrackerCron.js";

dotenv.config();

DataBase();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});