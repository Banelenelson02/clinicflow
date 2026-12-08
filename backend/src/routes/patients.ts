import { Router } from "express";
import { getPatients, registerPatient } from "../controllers/patientController.js";
import { ApiError } from "../utils/ApiError.js";

export function patientRoutes(isDatabaseConnected: () => boolean) {
  const router = Router();
  router.use((_req, _res, next) => {
    if (!isDatabaseConnected()) {
      next(new ApiError(503, "DATABASE_UNAVAILABLE", "Database connection is not ready."));
      return;
    }
    next();
  });
  router.get("/", getPatients);
  router.post("/", registerPatient);
  return router;
}
