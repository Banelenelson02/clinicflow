import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config/env.js";

const valid = { MONGODB_URI: "mongodb://localhost:27017" };

describe("environment configuration", () => {
  it("uses safe defaults", () => {
    expect(loadConfig(valid)).toMatchObject({
      PORT: 4000, MONGODB_DB_NAME: "clinicflow_demo", NODE_ENV: "development",
    });
  });

  it("rejects a missing database URI", () => {
    expect(() => loadConfig({})).toThrow("MONGODB_URI");
  });

  it.each(["0", "65536", "abc", "1.5"])("rejects invalid port %s", (PORT) => {
    expect(() => loadConfig({ ...valid, PORT })).toThrow("PORT");
  });

  it("does not reveal the invalid connection string", () => {
    expect(() => loadConfig({ MONGODB_URI: "secret-value" }))
      .toThrow(/^Invalid environment configuration: MONGODB_URI$/);
  });

  it("requires an isolated test database", () => {
    expect(() => loadConfig({ ...valid, NODE_ENV: "test" })).toThrow("_test");
    expect(loadConfig({ ...valid, NODE_ENV: "test", MONGODB_DB_NAME: "clinicflow_test" }).MONGODB_DB_NAME)
      .toBe("clinicflow_test");
  });
});
