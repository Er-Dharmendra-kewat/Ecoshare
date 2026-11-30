import mongoose from "mongoose";

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Keeping this in its own file makes it easy to reuse in server.js and seed scripts.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing. Please add it to backend/.env");
  }

  const conn = await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB_NAME || "user",
  });
  console.log(
    `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
  );
  return conn;
};

export default connectDB;
