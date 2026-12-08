import { z } from "zod";

const schema = z.object({
  PORT: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(65535)).default("4000"),
  MONGODB_URI: z.string().trim().refine(
    (value) => /^mongodb(?:\+srv)?:\/\/.+/.test(value),
    "Expected a MongoDB connection URI",
  ),
  MONGODB_DB_NAME: z.string().regex(/^[a-zA-Z0-9_-]{1,63}$/).default("clinicflow_demo"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => issue.path.join(".")))];
    throw new Error(`Invalid environment configuration: ${fields.join(", ")}`);
  }
  if (parsed.data.NODE_ENV === "test" && !parsed.data.MONGODB_DB_NAME.endsWith("_test")) {
    throw new Error("Test database name must end with _test");
  }
  return parsed.data;
}

export type AppConfig = ReturnType<typeof loadConfig>;
