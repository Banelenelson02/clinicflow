import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { allowedPrevious, transitionFields } from "../src/utils/statusTransitions.js";

describe("queue rules", () => {
  it("allows only forward transitions and cancellation before consultation", () => {
    expect(allowedPrevious).toEqual({
      scheduled: [], waiting: ["scheduled"], in_consultation: ["waiting"],
      completed: ["in_consultation"], cancelled: ["scheduled", "waiting"],
    });
  });
  it("sets only the relevant server-side timestamp", () => {
    const now = new Date();
    expect(transitionFields("waiting", now)).toEqual({ status: "waiting", checkedInAt: now });
    expect(transitionFields("in_consultation", now)).toEqual({ status: "in_consultation", consultationStartedAt: now });
    expect(transitionFields("completed", now)).toEqual({ status: "completed", completedAt: now });
    expect(transitionFields("cancelled", now)).toEqual({ status: "cancelled" });
  });
  it("rejects invalid status, ID and extra timestamps", async () => {
    const app = createApp(() => true);
    const url = "/api/v1/appointments/507f1f77bcf86cd799439011/status";
    expect((await request(app).patch(url).send({ status: "unknown" })).status).toBe(400);
    expect((await request(app).patch(url).send({ status: "waiting", checkedInAt: "2026-12-12" })).status).toBe(400);
    expect((await request(app).patch("/api/v1/appointments/bad/status").send({ status: "waiting" })).status).toBe(400);
  });
  it("validates queue dates and database readiness", async () => {
    expect((await request(createApp(() => true)).get("/api/v1/queue")).status).toBe(400);
    expect((await request(createApp()).get("/api/v1/queue?date=2026-12-12")).status).toBe(503);
  });
});
