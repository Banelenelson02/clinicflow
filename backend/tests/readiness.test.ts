import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("database readiness", () => {
  it("returns 503 without an active database connection", async () => {
    const response = await request(createApp()).get("/ready");
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("DATABASE_UNAVAILABLE");
  });

  it("returns 200 when the database connection is ready", async () => {
    const response = await request(createApp(() => true)).get("/ready");
    expect(response.status).toBe(200);
    expect(response.body.data.database).toBe("connected");
  });
});
