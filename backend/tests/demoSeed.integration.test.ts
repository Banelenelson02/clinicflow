import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from "../src/config/database.js";
import { loadConfig } from "../src/config/env.js";
import { Patient } from "../src/models/Patient.js";
import { Appointment } from "../src/models/Appointment.js";
import { seedDemo } from "../src/services/demoSeed.js";
import { getDailyStats } from "../src/services/statsService.js";

describe("deterministic demo fixture seed", () => {
  const day = "2091-01-15";
  const references = Array.from({ length: 8 }, (_, index) => "DEMO-" + (9001 + index));
  beforeAll(async () => {
    await connectDatabase(loadConfig({
      MONGODB_URI: process.env.TEST_MONGODB_URI,
      MONGODB_DB_NAME: process.env.TEST_MONGODB_DB_NAME ?? "clinicflow_test",
      NODE_ENV: "test",
    }));
    await Promise.all([Patient.init(), Appointment.init()]);
  }, 15000);
  afterAll(async () => {
    try {
      if (isDatabaseConnected()) {
        const patients = await Patient.find({ demoReference: { $in: references } }).select("_id");
        await Appointment.deleteMany({ patientId: { $in: patients.map(p => p._id) }, scheduledAt: { $gte: new Date("2091-01-14T22:00:00Z"), $lt: new Date("2091-01-15T22:00:00Z") } });
        await Patient.deleteMany({ demoReference: { $in: references } });
      }
    } finally { await disconnectDatabase(); }
  });
  it("seeds the same day twice without duplicate records or altered states", async () => {
    await seedDemo(day);
    const first = await getDailyStats(day);
    await seedDemo(day);
    expect(await getDailyStats(day)).toEqual(first);
    expect(await Patient.countDocuments({ demoReference: { $in: references } })).toBe(8);
    expect(first).toMatchObject({ total: 8, scheduled: 2, waiting: 2, inConsultation: 1, completed: 2, cancelled: 1, averageWaitMinutes: 10, waitSampleCount: 3 });
    const patient = await Patient.findOne({ demoReference: "DEMO-9004" });
    if (!patient) throw new Error("Missing seed patient");
    const appointment = await Appointment.findOne({ patientId: patient._id, scheduledAt: new Date("2091-01-15T07:15:00Z") });
    if (!appointment) throw new Error("Missing seed appointment");
    await Appointment.updateOne({ _id: appointment._id }, { $set: { status: "cancelled" } });
    await seedDemo(day);
    expect((await Appointment.findById(appointment._id))?.status).toBe("cancelled");
    expect(await getDailyStats(day)).toMatchObject({ total: 8, waiting: 1, cancelled: 2 });
  });
});
