import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config/env.js";

describe("hosted demo safeguards", () => {
  const app = createApp(() => true, { readOnly: true });
  it("blocks patient creation before reaching the database", async () => {
    const response = await request(app).post("/api/v1/patients").send({ displayName: "Demo Patient 01", demoReference: "DEMO-001" });
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("DEMO_READ_ONLY");
  });
  it("blocks appointment creation and lifecycle mutation", async () => {
    expect((await request(app).post("/api/v1/appointments").send({})).status).toBe(403);
    expect((await request(app).patch("/api/v1/appointments/507f1f77bcf86cd799439011/status").send({ status: "waiting" })).status).toBe(403);
    expect((await request(app).delete("/api/v1/patients")).status).toBe(403);
  });
  it("allows reads and preserves the health contract", async () => {
    const response = await request(app).get("/health");
    expect(response.body.data.status).toBe("ok");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-frame-options"]).toBe("DENY");
    expect((await request(app).get("/api/v1/stats/daily")).status).toBe(400);
  });
  it("rejects externally bound writable servers and non-demo production databases", () => {
    const env = { MONGODB_URI: "mongodb://localhost:27017" };
    expect(() => loadConfig({ ...env, HOST: "0.0.0.0" })).toThrow("loopback");
    expect(() => loadConfig({ ...env, NODE_ENV: "production", MONGODB_DB_NAME: "other_db" })).toThrow("clinicflow_demo");
    expect(loadConfig({ ...env, NODE_ENV: "production", HOST: "0.0.0.0" }).HOST).toBe("0.0.0.0");
  });
});
