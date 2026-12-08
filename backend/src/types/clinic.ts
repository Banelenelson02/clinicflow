export const appointmentStatuses = ["scheduled", "waiting", "in_consultation", "completed", "cancelled"] as const;
export type AppointmentStatus = typeof appointmentStatuses[number];
