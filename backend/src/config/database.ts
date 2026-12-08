import mongoose from "mongoose";
import type { AppConfig } from "./env.js";

export async function connectDatabase(config: Pick<AppConfig, "MONGODB_URI" | "MONGODB_DB_NAME">) {
  await mongoose.connect(config.MONGODB_URI, {
    dbName: config.MONGODB_DB_NAME,
    serverSelectionTimeoutMS: 5000,
    bufferCommands: false,
  });
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
