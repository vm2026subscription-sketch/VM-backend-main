import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is not defined in environment variables!");
    }
    console.log("\n🚀 Attempting to connect to MongoDB...\n");
    const conn = await mongoose.connect(process.env.MONGODB_URL);
    const { host, port, name: dbName } = conn.connection;
    console.log(`✅ MongoDB Connected!\n   Host: ${host}\n   Port: ${port}\n   Database: ${dbName}\n`);
  } catch (error) {
    console.error("❌ MongoDB connection failed!\n", error);
    process.exit(1);
  }
};
