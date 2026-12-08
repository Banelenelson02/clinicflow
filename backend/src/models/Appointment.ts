import mongoose, { Schema } from "mongoose";
import { appointmentStatuses } from "../types/clinic.js";

const appointmentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
  scheduledAt: { type: Date, required: true },
  status: { type: String, enum: appointmentStatuses, default: "scheduled", required: true },
  checkedInAt: { type: Date, default: null },
  consultationStartedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false, bufferCommands: false });

// One booking per patient at the same instant, independent of other patients.
appointmentSchema.index({ patientId: 1, scheduledAt: 1 }, { unique: true });
appointmentSchema.index({ scheduledAt: 1, _id: 1 });

export const Appointment = mongoose.model("Appointment", appointmentSchema);
