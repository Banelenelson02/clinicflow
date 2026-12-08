import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("backend foundation", () => {
  const app = createApp();

  it("returns a JSON health response", async () => {
    const response = await request(app).get("/health");
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("application/json");
    expect(response.body).toEqual({
      data: { status: "ok", service: "clinicflow-backend" },
    });
  });

  it("does not expose Express through X-Powered-By", async () => {
    const response = await request(app).get("/health");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("returns a consistent JSON 404 for unknown routes", async () => {
    const response = await request(app).get("/api/v1/unknown");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Route not found" },
    });
  });

  it("rejects malformed JSON without exposing a stack trace", async () => {
    const response = await request(app)
      .post("/api/v1/unknown")
      .set("Content-Type", "application/json")
      .send('{"broken":');
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: { code: "VALIDATION_ERROR", message: "Invalid JSON body" },
    });
  });

  it("rejects oversized JSON bodies", async () => {
    const response = await request(app)
      .post("/api/v1/unknown")
      .send({ payload: "x".repeat(110 * 1024) });
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });
});
