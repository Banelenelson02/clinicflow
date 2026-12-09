import type { Request, Response } from "express";
import { appointmentInput, dateFilter, objectId, statusInput } from "../validators/appointment.js";
import { bookAppointment, listAppointments, changeAppointmentStatus } from "../services/appointmentService.js";
import { ApiError } from "../utils/ApiError.js";

export async function getAppointments(req: Request, res: Response) {
  const parsed = dateFilter.safeParse(req.query.date);
  if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Provide a valid YYYY-MM-DD date between 2000 and 2099.");
  res.set("Cache-Control", "no-store").json({ data: await listAppointments(parsed.data) });
}

export async function createAppointment(req: Request, res: Response) {
  const parsed = appointmentInput.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Select a valid patient and an ISO appointment time with an explicit timezone.");
  res.status(201).json({ data: await bookAppointment(parsed.data) });
}

export async function updateStatus(req: Request, res: Response) {
  const id = objectId.safeParse(req.params.id);
  const body = statusInput.safeParse(req.body);
  if (!id.success || !body.success) {
    throw new ApiError(400, "VALIDATION_ERROR", "Provide a valid appointment ID and status.");
  }
  res.json({ data: await changeAppointmentStatus(id.data, body.data.status) });
}
