import type { AppointmentStatus } from "../types/clinic.js";

export const allowedPrevious: Record<AppointmentStatus, AppointmentStatus[]> = {
  scheduled: [],
  waiting: ["scheduled"],
  in_consultation: ["waiting"],
  completed: ["in_consultation"],
  cancelled: ["scheduled", "waiting"],
};

export function transitionFields(status: AppointmentStatus, now: Date) {
  switch (status) {
    case "waiting": return { status, checkedInAt: now };
    case "in_consultation": return { status, consultationStartedAt: now };
    case "completed": return { status, completedAt: now };
    default: return { status };
  }
}
