import { Appointment } from "../models/Appointment.js";
import { Patient } from "../models/Patient.js";
import { dayRange } from "../utils/dayRange.js";
import { serializeAppointment } from "./appointmentService.js";

export async function getQueue(day: string) {
  const { start, end } = dayRange(day);
  const records = await Appointment.find({
    scheduledAt: { $gte: start, $lt: end },
    status: { $in: ["waiting", "in_consultation"] },
  }).sort({ checkedInAt: 1, _id: 1 }).lean().exec();
  const patients = await Patient.find({ _id: { $in: records.map(record => record.patientId) } }).select("displayName").lean().exec();
  const names = new Map(patients.map(patient => [patient._id.toString(), patient.displayName]));
  return records.map(record => ({
    ...serializeAppointment(record),
    patientDisplayName: names.get(record.patientId.toString()) ?? "Unknown demo patient",
  }));
}
