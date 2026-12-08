import { ApiError } from "./ApiError.js";

// ClinicFlow's demo supports modern Johannesburg calendar dates (UTC+02:00).
export function dayRange(day: string): { start: Date; end: Date } {
  if (!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(day)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Use a valid date in YYYY-MM-DD format between 2000 and 2099.");
  }
  const midnight = new Date(day + "T00:00:00.000Z");
  if (!Number.isFinite(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) {
    throw new ApiError(400, "VALIDATION_ERROR", "Use a valid calendar date.");
  }
  const start = new Date(midnight.getTime() - 2 * 60 * 60 * 1000);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}
