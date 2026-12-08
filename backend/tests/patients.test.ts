import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { patientInput } from "../src/validators/patient.js";

describe("patient input and readiness", () => {
  const valid = { displayName: "Demo Patient 01", demoReference: "DEMO-001" };
  it("accepts and trims synthetic records", () => {
    expect(patientInput.parse({ ...valid, displayName: " Demo Patient 01 " })).toEqual(valid);
  });
  it.each([
    { ...valid, displayName: "Jane Smith" },
    { ...valid, demoReference: "123456" },
    { ...valid, email: "demo@example.com" },
    { ...valid, displayName: "" },
  ])("rejects unsupported patient data", (body) => {
    expect(patientInput.safeParse(body).success).toBe(false);
  });
  it("returns 400 for invalid requests before database access", async () => {
    const response = await request(createApp(() => true)).post("/api/v1/patients").send({ displayName: "real name" });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
  it("returns 503 when the database is unavailable", async () => {
    const response = await request(createApp()).get("/api/v1/patients");
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("DATABASE_UNAVAILABLE");
  });
});
