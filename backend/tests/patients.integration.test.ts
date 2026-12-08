import { randomInt } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";
import { Patient } from "../src/models/Patient.js";

describe("patient registration with MongoDB", () => {
  const reference = "DEMO-" + randomInt(100000000, 999999999);
  const concurrentReference = reference + "1";
  const payload = { displayName: "Demo Patient 01", demoReference: reference };
  const app = createApp(isDatabaseConnected);
  beforeAll(async () => {
    await connectDatabase(loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    }));
    await Patient.init();
  }, 15000);
  afterAll(async () => {
    try {
      if (isDatabaseConnected()) await Patient.deleteMany({ demoReference: { $in: [reference, concurrentReference] } });
    } finally {
      await disconnectDatabase();
    }
  });
  it("registers, persists and lists a fictional patient", async () => {
    const created = await request(app).post("/api/v1/patients").send(payload);
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject(payload);
    expect(created.body.data.id).toMatch(/^[a-f0-9]{24}$/);
    expect(await Patient.findById(created.body.data.id)).not.toBeNull();
    const list = await request(app).get("/api/v1/patients");
    expect(list.status).toBe(200);
    expect(list.body.data).toContainEqual(created.body.data);
  });
  it("rejects a duplicate reference", async () => {
    const response = await request(app).post("/api/v1/patients").send(payload);
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("CONFLICT");
    expect(await Patient.countDocuments({ demoReference: reference })).toBe(1);
  });
  it("allows only one of two simultaneous registrations", async () => {
    const body = { ...payload, demoReference: concurrentReference };
    const responses = await Promise.all([
      request(app).post("/api/v1/patients").send(body),
      request(app).post("/api/v1/patients").send(body),
    ]);
    expect(responses.map(r => r.status).sort()).toEqual([201, 409]);
    expect(await Patient.countDocuments({ demoReference: concurrentReference })).toBe(1);
  });
});
