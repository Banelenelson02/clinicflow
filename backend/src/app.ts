import express, { type ErrorRequestHandler } from "express";
import { patientRoutes } from "./routes/patients.js";
import { appointmentRoutes } from "./routes/appointments.js";
import { queueRoutes } from "./routes/queue.js";
import { statsRoutes } from "./routes/stats.js";
import { ApiError } from "./utils/ApiError.js";

/** Construct the app without starting a server, so tests can exercise it. */
export function createApp(isDatabaseConnected: () => boolean = () => false) {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({
      data: { status: "ok", service: "clinicflow-backend" },
    });
  });

  app.get("/ready", (_req, res) => {
    if (!isDatabaseConnected()) {
      res.status(503).json({
        error: { code: "DATABASE_UNAVAILABLE", message: "Database connection is not ready" },
      });
      return;
    }
    res.status(200).json({ data: { status: "ready", database: "connected" } });
  });

  app.use("/api/v1/patients", patientRoutes(isDatabaseConnected));
  app.use("/api/v1/appointments", appointmentRoutes(isDatabaseConnected));
  app.use("/api/v1/queue", queueRoutes(isDatabaseConnected));
  app.use("/api/v1/stats", statsRoutes(isDatabaseConnected));

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: "NOT_FOUND", message: "Route not found" },
    });
  });

  const handleError: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (err instanceof ApiError) {
      res.status(err.status).json({ error: { code: err.code, message: err.message } });
      return;
    }

    if (err?.type === "entity.parse.failed") {
      res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: "Invalid JSON body" },
      });
      return;
    }

    if (err?.type === "entity.too.large") {
      res.status(413).json({
        error: { code: "PAYLOAD_TOO_LARGE", message: "Request body too large" },
      });
      return;
    }

    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Unexpected server error" },
    });
  };

  app.use(handleError);

  return app;
}
