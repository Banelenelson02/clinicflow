import { randomInt } from "node:crypto";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";
import { Patient } from "../src/models/Patient.js";
import { Appointment } from "../src/models/Appointment.js";

describe("appointment scheduling with MongoDB", () => {
  const reference = "DEMO-" + randomInt(100000000, 999999999);
  const app = createApp(isDatabaseConnected);
  let patientId: string;
  const day = "2026-12-12";
  const scheduledAt = "2026-12-12T09:00:00+02:00";
  beforeAll(async () => {
    await connectDatabase(loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    }));
    await Promise.all([Patient.init(), Appointment.init()]);
    patientId = (await Patient.create({ displayName: "Demo Patient 02", demoReference: reference })).id;
  }, 15000);
  afterAll(async () => {
    try {
      if (isDatabaseConnected() && patientId) {
        await Appointment.deleteMany({ patientId });
        await Patient.deleteOne({ _id: patientId });
      }
    } finally { await disconnectDatabase(); }
  });
  it("creates a scheduled booking and persists it", async () => {
    const response = await request(app).post("/api/v1/appointments").send({ patientId, scheduledAt });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ patientId, scheduledAt: "2026-12-12T07:00:00.000Z", status: "scheduled", checkedInAt: null, consultationStartedAt: null, completedAt: null });
    expect(await Appointment.findById(response.body.data.id)).not.toBeNull();
  });
  it("rejects duplicate instants including equivalent offsets", async () => {
    const response = await request(app).post("/api/v1/appointments").send({ patientId, scheduledAt: "2026-12-12T07:00:00Z" });
    expect(response.status).toBe(409);
  });
  it("requires an existing patient", async () => {
    const response = await request(app).post("/api/v1/appointments").send({ patientId: new mongoose.Types.ObjectId().toHexString(), scheduledAt });
    expect(response.status).toBe(404);
  });
  it("filters by Johannesburg day and sorts by visit time", async () => {
    for (const time of ["2026-12-12T00:00:00+02:00", "2026-12-13T00:00:00+02:00"]) {
      expect((await request(app).post("/api/v1/appointments").send({ patientId, scheduledAt: time })).status).toBe(201);
    }
    const response = await request(app).get("/api/v1/appointments").query({ date: day });
    expect(response.status).toBe(200);
    expect(response.body.data.filter((row: { patientId: string }) => row.patientId === patientId).map((row: { scheduledAt: string }) => row.scheduledAt)).toEqual(["2026-12-11T22:00:00.000Z", "2026-12-12T07:00:00.000Z"]);
  });
  it("enforces uniqueness for concurrent booking requests", async () => {
    const body = { patientId, scheduledAt: "2026-12-12T10:00:00+02:00" };
    const results = await Promise.all([request(app).post("/api/v1/appointments").send(body), request(app).post("/api/v1/appointments").send(body)]);
    expect(results.map(result => result.status).sort()).toEqual([201, 409]);
  });
});
