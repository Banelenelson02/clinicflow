import type { AppointmentStatus } from "../types/clinic.js";
import { allowedPrevious, transitionFields } from "../utils/statusTransitions.js";
import { Appointment } from "../models/Appointment.js";
import { Patient } from "../models/Patient.js";
import { ApiError } from "../utils/ApiError.js";
import { dayRange } from "../utils/dayRange.js";
import type { AppointmentInput } from "../validators/appointment.js";

type AppointmentRecord = {
  _id: { toString(): string };
  patientId: { toString(): string };
  scheduledAt: Date;
  status: string;
  checkedInAt?: Date | null;
  consultationStartedAt?: Date | null;
  completedAt?: Date | null;
  createdAt: Date;
};

export function serializeAppointment(record: AppointmentRecord) {
  return {
    id: record._id.toString(),
    patientId: record.patientId.toString(),
    scheduledAt: record.scheduledAt.toISOString(),
    status: record.status,
    checkedInAt: record.checkedInAt?.toISOString() ?? null,
    consultationStartedAt: record.consultationStartedAt?.toISOString() ?? null,
    completedAt: record.completedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listAppointments(day: string) {
  const { start, end } = dayRange(day);
  const records = await Appointment.find({ scheduledAt: { $gte: start, $lt: end } })
    .sort({ scheduledAt: 1, _id: 1 }).lean().exec();
  return records.map(serializeAppointment);
}

export async function bookAppointment(input: AppointmentInput) {
  if (!await Patient.exists({ _id: input.patientId })) {
    throw new ApiError(404, "NOT_FOUND", "The selected demo patient does not exist.");
  }
  try {
    const record = await Appointment.create({ patientId: input.patientId, scheduledAt: new Date(input.scheduledAt) });
    return serializeAppointment(record);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new ApiError(409, "CONFLICT", "This patient already has a booking at that time.");
    }
    throw error;
  }
}

export async function changeAppointmentStatus(id: string, status: AppointmentStatus) {
  const previous = allowedPrevious[status];
  // One conditional database operation prevents duplicate or stale transitions.
  const record = previous.length > 0 ? await Appointment.findOneAndUpdate(
    { _id: id, status: { $in: previous } },
    { $set: transitionFields(status, new Date()) },
    { new: true, runValidators: true },
  ).exec() : null;
  if (record) return serializeAppointment(record);
  if (!await Appointment.exists({ _id: id })) {
    throw new ApiError(404, "NOT_FOUND", "Appointment not found.");
  }
  throw new ApiError(409, "CONFLICT", "This status change is not allowed. Refresh and try again.");
}
