import { api } from './client';
import type { ApiResponse, Patient } from '../types/clinic';

export type PatientInput = Pick<Patient, 'displayName' | 'demoReference'>;

export async function listPatients(signal?: AbortSignal) {
  const response = await api.get<ApiResponse<Patient[]>>('/api/v1/patients', { signal });
  if (!Array.isArray(response.data?.data)) throw new Error('Invalid patient response');
  return response.data.data;
}

export async function createPatient(input: PatientInput) {
  const response = await api.post<ApiResponse<Patient>>('/api/v1/patients', input);
  if (!response.data?.data?.id) throw new Error('Invalid registration response');
  return response.data.data;
}
