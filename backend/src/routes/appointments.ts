import { Router } from "express";
import { createAppointment, getAppointments, updateStatus } from "../controllers/appointmentController.js";
import { ApiError } from "../utils/ApiError.js";

export function appointmentRoutes(isDatabaseConnected: () => boolean) {
  const router = Router();
  router.use((_req, _res, next) => {
    if (!isDatabaseConnected()) return next(new ApiError(503, "DATABASE_UNAVAILABLE", "Database connection is not ready."));
    next();
  });
  router.get("/", getAppointments);
  router.post("/", createAppointment);
  router.patch("/:id/status", updateStatus);
  return router;
}
