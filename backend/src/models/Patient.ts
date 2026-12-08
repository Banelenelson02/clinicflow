import mongoose, { Schema } from "mongoose";

const patientSchema = new Schema({
  displayName: { type: String, required: true, trim: true, match: /^Demo Patient [0-9]{1,12}$/ },
  demoReference: { type: String, required: true, trim: true, match: /^DEMO-[0-9]{1,12}$/, unique: true },
}, { timestamps: true, versionKey: false, bufferCommands: false });

export const Patient = mongoose.model("Patient", patientSchema);
