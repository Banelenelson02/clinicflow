import { Patient } from "../models/Patient.js";
import { Appointment } from "../models/Appointment.js";
import { dayRange } from "../utils/dayRange.js";
import type { AppointmentStatus } from "../types/clinic.js";

const fixtures: { hour: number; minute: number; status: AppointmentStatus; wait?: number }[] = [
  { hour: 8, minute: 0, status: "completed", wait: 10 },
  { hour: 8, minute: 30, status: "completed", wait: 15 },
  { hour: 9, minute: 0, status: "in_consultation", wait: 5 },
  { hour: 9, minute: 15, status: "waiting" },
  { hour: 9, minute: 30, status: "waiting" },
  { hour: 10, minute: 0, status: "scheduled" },
  { hour: 10, minute: 30, status: "scheduled" },
  { hour: 11, minute: 0, status: "cancelled" },
];

// Only insert missing fixtures. Never delete or overwrite existing records.
export async function seedDemo(day: string) {
  const { start } = dayRange(day);
  for (const [index, fixture] of fixtures.entries()) {
    const number = 9001 + index;
    const patient = await Patient.findOneAndUpdate(
      { demoReference: "DEMO-" + number },
      { $setOnInsert: { displayName: "Demo Patient " + number, demoReference: "DEMO-" + number } },
      { upsert: true, new: true, runValidators: true, timestamps: { createdAt: true, updatedAt: false } },
    );
    if (!patient) throw new Error("Unable to ensure synthetic patient fixture");
    const scheduledAt = new Date(start.getTime() + (fixture.hour * 60 + fixture.minute) * 60000);
    const checkedInAt = ["waiting", "in_consultation", "completed"].includes(fixture.status)
      ? new Date(scheduledAt.getTime() - 5 * 60000) : null;
    const consultationStartedAt = checkedInAt && fixture.wait !== undefined
      ? new Date(checkedInAt.getTime() + fixture.wait * 60000) : null;
    const completedAt = fixture.status === "completed" && consultationStartedAt
      ? new Date(consultationStartedAt.getTime() + 20 * 60000) : null;
    await Appointment.updateOne(
      { patientId: patient._id, scheduledAt },
      { $setOnInsert: { patientId: patient._id, scheduledAt, status: fixture.status, checkedInAt, consultationStartedAt, completedAt } },
      { upsert: true, runValidators: true, timestamps: { createdAt: true, updatedAt: false } },
    );
  }
  return { date: day, fixtureCount: fixtures.length };
}
