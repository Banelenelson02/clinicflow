import { appointmentStatuses } from "../types/clinic.js";
import { z } from "zod";
import { dayRange } from "../utils/dayRange.js";

export const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/);
export const dateFilter = z.string().refine(value => {
  try { dayRange(value); return true; } catch { return false; }
}, "Invalid Johannesburg calendar date");

export const appointmentInput = z.object({
  patientId: objectId,
  scheduledAt: z.string().datetime({ offset: true }).refine(value => {
    const instant = new Date(value);
    if (!Number.isFinite(instant.getTime())) return false;
    const local = new Date(instant.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 10);
    return dateFilter.safeParse(local).success;
  }, "Appointment must fall within the supported date range"),
}).strict();
export type AppointmentInput = z.infer<typeof appointmentInput>;

export const statusInput = z.object({ status: z.enum(appointmentStatuses) }).strict();
