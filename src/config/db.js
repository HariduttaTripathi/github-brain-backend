import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI not set. Continuing without a database connection.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected ✅");
    return true;
  } catch (error) {
    console.error("DB connection error:", error.message);
    return false;
  }
};