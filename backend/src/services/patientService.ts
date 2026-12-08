import { Patient } from "../models/Patient.js";
import type { PatientInput } from "../validators/patient.js";
import { ApiError } from "../utils/ApiError.js";

type PatientRecord = { _id: { toString(): string }; displayName: string; demoReference: string; createdAt: Date };
function serialize(patient: PatientRecord) {
  return {
    id: patient._id.toString(),
    displayName: patient.displayName,
    demoReference: patient.demoReference,
    createdAt: patient.createdAt.toISOString(),
  };
}

export async function listPatients() {
  const patients = await Patient.find().sort({ createdAt: -1, _id: -1 }).lean().exec();
  return patients.map(serialize);
}

export async function createPatient(input: PatientInput) {
  try {
    const patient = await Patient.create(input);
    return serialize(patient);
  } catch (error) {
    // Rely on the database unique index, not a race-prone existence check.
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new ApiError(409, "CONFLICT", "This demo reference is already registered.");
    }
    throw error;
  }
}
