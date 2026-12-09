import { randomInt } from "node:crypto";
import request from "supertest";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";
import { Patient } from "../src/models/Patient.js";
import { Appointment } from "../src/models/Appointment.js";

describe("patient queue integration", () => {
  const app = createApp(isDatabaseConnected);
  let patientId: string;
  const day = "2026-12-12";
  beforeAll(async () => {
    await connectDatabase(loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    }));
    await Promise.all([Patient.init(), Appointment.init()]);
    patientId = (await Patient.create({ displayName: "Demo Patient 07", demoReference: "DEMO-" + randomInt(100000000, 999999999) })).id;
  }, 15000);
  afterAll(async () => {
    try {
      if (patientId && isDatabaseConnected()) {
        await Appointment.deleteMany({ patientId });
        await Patient.deleteOne({ _id: patientId });
      }
    } finally { await disconnectDatabase(); }
  });
  async function book(time: string, date = day) {
    const response = await request(app).post("/api/v1/appointments").send({ patientId, scheduledAt: date + "T" + time + ":00+02:00" });
    expect(response.status).toBe(201);
    return response.body.data.id as string;
  }
  function change(id: string, status: string) {
    return request(app).patch("/api/v1/appointments/" + id + "/status").send({ status });
  }
  async function queue(date = day) {
    const response = await request(app).get("/api/v1/queue").query({ date });
    expect(response.status).toBe(200);
    return response.body.data.filter((row: { patientId: string }) => row.patientId === patientId);
  }
  it("moves a patient through check-in, consultation and completion with persisted timestamps", async () => {
    const id = await book("08:00");
    expect((await change(id, "completed")).status).toBe(409);
    const waiting = await change(id, "waiting");
    expect(waiting.status).toBe(200);
    expect(waiting.body.data.checkedInAt).toBeTruthy();
    expect((await change(id, "waiting")).status).toBe(409);
    expect(await queue()).toContainEqual(expect.objectContaining({ id, patientDisplayName: "Demo Patient 07", status: "waiting" }));
    const active = await change(id, "in_consultation");
    expect(active.status).toBe(200);
    expect(active.body.data.checkedInAt).toBe(waiting.body.data.checkedInAt);
    expect(active.body.data.consultationStartedAt).toBeTruthy();
    expect((await change(id, "cancelled")).status).toBe(409);
    const completed = await change(id, "completed");
    expect(completed.status).toBe(200);
    expect(completed.body.data.completedAt).toBeTruthy();
    expect((await Appointment.findById(id))?.status).toBe("completed");
    expect((await queue()).some((row: { id: string }) => row.id === id)).toBe(false);
    expect((await change(id, "scheduled")).status).toBe(409);
  });
  it("allows exactly one concurrent check-in", async () => {
    const id = await book("09:00");
    const results = await Promise.all([change(id, "waiting"), change(id, "waiting")]);
    expect(results.map(result => result.status).sort()).toEqual([200, 409]);
    expect((await change(id, "cancelled")).status).toBe(200);
    expect((await queue()).some((row: { id: string }) => row.id === id)).toBe(false);
  });
  it("orders by check-in time, excludes other dates and returns 404 for missing IDs", async () => {
    const first = await book("10:00");
    const second = await book("09:30");
    const otherDay = await book("10:00", "2026-12-13");
    for (const id of [first, second, otherDay]) expect((await change(id, "waiting")).status).toBe(200);
    // Set deterministic check-in times to verify ordering independent of scheduling time.
    await Appointment.updateOne({ _id: first }, { checkedInAt: new Date("2026-12-12T07:00:00Z") });
    await Appointment.updateOne({ _id: second }, { checkedInAt: new Date("2026-12-12T07:05:00Z") });
    expect((await queue()).map((row: { id: string }) => row.id)).toEqual([first, second]);
    expect((await queue("2026-12-13")).map((row: { id: string }) => row.id)).toEqual([otherDay]);
    expect((await change(new mongoose.Types.ObjectId().toHexString(), "waiting")).status).toBe(404);
  });
});
