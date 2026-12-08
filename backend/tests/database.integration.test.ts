import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";

describe("MongoDB integration", () => {
  beforeAll(async () => {
    const config = loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    });
    await connectDatabase(config);
  }, 10000);

  afterAll(async () => {
    await disconnectDatabase();
  });

  it("connects and responds to a database ping", async () => {
    expect(isDatabaseConnected()).toBe(true);
    const db = mongoose.connection.db;
    if (!db) throw new Error("Missing database");
    expect((await db.command({ ping: 1 })).ok).toBe(1);
  });

  it("writes and reads an isolated synthetic document", async () => {
    const db = mongoose.connection.db;
    if (!db) throw new Error("Missing database");
    const collection = db.collection<{ _id: string; displayName: string }>("connection_checks");
    const id = randomUUID();
    try {
      await collection.insertOne({ _id: id, displayName: "Synthetic connection check" });
      expect(await collection.findOne({ _id: id })).toEqual({
        _id: id, displayName: "Synthetic connection check",
      });
    } finally {
      await collection.deleteOne({ _id: id });
    }
  });
});
