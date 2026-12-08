import { api } from './client';
import type { Appointment, ApiResponse } from '../types/clinic';

export type AppointmentInput = Pick<Appointment, 'patientId' | 'scheduledAt'>;

export async function listAppointments(date: string, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<Appointment[]>>('/api/v1/appointments', { params: { date }, signal });
  if (!Array.isArray(response.data?.data)) throw new Error('Invalid appointment list');
  return response.data.data;
}

export async function createAppointment(input: AppointmentInput) {
  const response = await api.post<ApiResponse<Appointment>>('/api/v1/appointments', input);
  if (!response.data?.data?.id) throw new Error('Invalid appointment response');
  return response.data.data;
}
