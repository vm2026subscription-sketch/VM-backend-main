import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in environment variables!");
    }
    console.log("\n🚀 Attempting to connect to MongoDB...\n");
    const conn = await mongoose.connect(process.env.MONGO_URI);
    const { host, port, name: dbName } = conn.connection;
    console.log(`✅ MongoDB Connected!\n   Host: ${host}\n   Port: ${port}\n   Database: ${dbName}\n`);
  } catch (error) {
    console.error("❌ MongoDB connection failed!\n", error);
    process.exit(1);
  }
};
