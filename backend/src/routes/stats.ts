import { Router } from "express";
import { dateFilter } from "../validators/appointment.js";
import { ApiError } from "../utils/ApiError.js";
import { getDailyStats } from "../services/statsService.js";

export function statsRoutes(isDatabaseConnected: () => boolean) {
  const router = Router();
  router.get("/daily", async (req, res) => {
    if (!isDatabaseConnected()) throw new ApiError(503, "DATABASE_UNAVAILABLE", "Database connection is not ready.");
    const date = dateFilter.safeParse(req.query.date);
    if (!date.success) throw new ApiError(400, "VALIDATION_ERROR", "Provide a valid YYYY-MM-DD date.");
    res.set("Cache-Control", "no-store").json({ data: await getDailyStats(date.data) });
  });
  return router;
}
