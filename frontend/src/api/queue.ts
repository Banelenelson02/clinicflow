import { api } from './client';
import type { ApiResponse, QueueEntry } from '../types/clinic';

export async function listQueue(date: string, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<QueueEntry[]>>('/api/v1/queue', { params: { date }, signal });
  if (!Array.isArray(response.data?.data)) throw new Error('Invalid queue response');
  return response.data.data;
}
