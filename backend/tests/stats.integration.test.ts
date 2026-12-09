import { randomInt } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";
import { Patient } from "../src/models/Patient.js";
import { Appointment } from "../src/models/Appointment.js";

describe("daily analytics integration", () => {
  const app = createApp(isDatabaseConnected);
  const day = "2090-06-12";
  let patientId: string;
  beforeAll(async () => {
    await connectDatabase(loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    }));
    await Promise.all([Patient.init(), Appointment.init()]);
    patientId = (await Patient.create({ displayName: "Demo Patient 08", demoReference: "DEMO-" + randomInt(100000000, 999999999) })).id;
    const checkIn = new Date("2090-06-12T07:00:00Z");
    await Appointment.insertMany([
      { patientId, scheduledAt: new Date("2090-06-11T22:00:00Z"), status: "scheduled" },
      { patientId, scheduledAt: new Date("2090-06-12T06:30:00Z"), status: "waiting", checkedInAt: checkIn },
      { patientId, scheduledAt: new Date("2090-06-12T07:00:00Z"), status: "in_consultation", checkedInAt: checkIn, consultationStartedAt: new Date("2090-06-12T07:10:00Z") },
      { patientId, scheduledAt: new Date("2090-06-12T07:30:00Z"), status: "completed", checkedInAt: checkIn, consultationStartedAt: new Date("2090-06-12T07:15:00Z"), completedAt: new Date("2090-06-12T08:00:00Z") },
      { patientId, scheduledAt: new Date("2090-06-12T08:00:00Z"), status: "cancelled" },
      { patientId, scheduledAt: new Date("2090-06-12T08:30:00Z"), status: "completed", checkedInAt: checkIn, consultationStartedAt: new Date("2090-06-12T06:59:00Z") },
      { patientId, scheduledAt: new Date("2090-06-12T22:00:00Z"), status: "scheduled" },
    ]);
  }, 15000);
  afterAll(async () => {
    try {
      if (patientId && isDatabaseConnected()) {
        await Appointment.deleteMany({ patientId });
        await Patient.deleteOne({ _id: patientId });
      }
    } finally { await disconnectDatabase(); }
  });
  async function stats(date: string) {
    const response = await request(app).get("/api/v1/stats/daily").query({ date });
    expect(response.status).toBe(200);
    return response.body.data;
  }
  it("counts states, uses Johannesburg day boundaries and excludes invalid wait samples", async () => {
    expect(await stats(day)).toEqual({
      date: day, total: 6, scheduled: 1, waiting: 1, inConsultation: 1,
      completed: 2, cancelled: 1, averageWaitMinutes: 12.5, waitSampleCount: 2,
    });
  });
  it("returns null wait time when no consultations started", async () => {
    expect(await stats("2090-06-13")).toEqual({
      date: "2090-06-13", total: 1, scheduled: 1, waiting: 0, inConsultation: 0,
      completed: 0, cancelled: 0, averageWaitMinutes: null, waitSampleCount: 0,
    });
  });
  it("returns an explicit zero-count result for an empty day", async () => {
    expect(await stats("2090-06-14")).toEqual({
      date: "2090-06-14", total: 0, scheduled: 0, waiting: 0, inConsultation: 0,
      completed: 0, cancelled: 0, averageWaitMinutes: null, waitSampleCount: 0,
    });
  });
});
