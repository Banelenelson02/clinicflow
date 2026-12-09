import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("daily statistics validation", () => {
  it.each(["", "?date=2026-02-30", "?date=2026-12-12&date=2026-12-13", "?date=2100-01-01"])("rejects invalid date query %s", async query => {
    const response = await request(createApp(() => true)).get("/api/v1/stats/daily" + query);
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
  it("returns 503 when the database is unavailable", async () => {
    expect((await request(createApp()).get("/api/v1/stats/daily?date=2026-12-12")).status).toBe(503);
  });
});
