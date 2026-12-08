import type { Request, Response } from "express";
import { patientInput } from "../validators/patient.js";
import { createPatient, listPatients } from "../services/patientService.js";
import { ApiError } from "../utils/ApiError.js";

export async function getPatients(_req: Request, res: Response) {
  res.set("Cache-Control", "no-store").json({ data: await listPatients() });
}

export async function registerPatient(req: Request, res: Response) {
  const input = patientInput.safeParse(req.body);
  if (!input.success) {
    throw new ApiError(400, "VALIDATION_ERROR", "Use a fictional name such as Demo Patient 01 and a reference such as DEMO-001. No extra fields are accepted.");
  }
  res.status(201).json({ data: await createPatient(input.data) });
}
