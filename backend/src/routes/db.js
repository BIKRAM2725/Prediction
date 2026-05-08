import mongoose from "mongoose";

export const DataBase = async () => {
  try {
    const link = process.env.MONGODB_URL;

    if (!link) {
      throw new Error("MONGODB_URL not defined in .env");
    }

    await mongoose.connect(link);

    console.log("MongoDB connected successfully");

    mongoose.connection.on("error", (err) => {
      console.log(" MongoDB runtime error:", err.message);
    });

  } catch (error) {
    console.log("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};