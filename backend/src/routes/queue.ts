import { Router } from "express";
import { dateFilter } from "../validators/appointment.js";
import { ApiError } from "../utils/ApiError.js";
import { getQueue } from "../services/queueService.js";

export function queueRoutes(isDatabaseConnected: () => boolean) {
  const router = Router();
  router.get("/", async (req, res) => {
    if (!isDatabaseConnected()) throw new ApiError(503, "DATABASE_UNAVAILABLE", "Database connection is not ready.");
    const day = dateFilter.safeParse(req.query.date);
    if (!day.success) throw new ApiError(400, "VALIDATION_ERROR", "Provide a valid YYYY-MM-DD date.");
    res.set("Cache-Control", "no-store").json({ data: await getQueue(day.data) });
  });
  return router;
}
