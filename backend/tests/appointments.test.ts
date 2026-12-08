import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { dayRange } from "../src/utils/dayRange.js";
import { appointmentInput } from "../src/validators/appointment.js";

const valid = { patientId: "507f1f77bcf86cd799439011", scheduledAt: "2026-12-12T09:00:00+02:00" };
describe("appointment validation", () => {
  it("converts a Johannesburg day to a half-open UTC range", () => {
    const { start, end } = dayRange("2026-12-12");
    expect(start.toISOString()).toBe("2026-12-11T22:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-12T22:00:00.000Z");
  });
  it.each(["2026-02-29", "2026-04-31", "2026-13-01", "2026-1-01", "2100-01-01"])("rejects invalid date %s", day => {
    expect(() => dayRange(day)).toThrow();
  });
  it("accepts leap days and explicit offsets", () => {
    expect(dayRange("2028-02-29").start.toISOString()).toBe("2028-02-28T22:00:00.000Z");
    expect(appointmentInput.safeParse(valid).success).toBe(true);
  });
  it.each([
    { ...valid, patientId: "bad" },
    { ...valid, scheduledAt: "2026-12-12T09:00:00" },
    { ...valid, scheduledAt: "2026-02-30T09:00:00+02:00" },
    { ...valid, status: "completed" },
  ])("rejects invalid booking payload", body => {
    expect(appointmentInput.safeParse(body).success).toBe(false);
  });
  it("rejects missing and repeated date filters", async () => {
    const app = createApp(() => true);
    expect((await request(app).get("/api/v1/appointments")).status).toBe(400);
    expect((await request(app).get("/api/v1/appointments?date=2026-12-12&date=2026-12-13")).status).toBe(400);
  });
  it("returns 400 for invalid booking and 503 when disconnected", async () => {
    expect((await request(createApp(() => true)).post("/api/v1/appointments").send({})).status).toBe(400);
    expect((await request(createApp()).get("/api/v1/appointments?date=2026-12-12")).status).toBe(503);
  });
});
