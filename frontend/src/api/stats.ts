import { api } from './client';
import type { ApiResponse, DailyStats } from '../types/clinic';

export async function getDailyStats(date: string, signal?: AbortSignal): Promise<DailyStats> {
  const response = await api.get<ApiResponse<DailyStats>>('/api/v1/stats/daily', { params: { date }, signal });
  const stats = response.data?.data;
  if (!stats || stats.date !== date ||
    ![stats.total, stats.scheduled, stats.waiting, stats.inConsultation, stats.completed, stats.cancelled, stats.waitSampleCount].every(value => Number.isSafeInteger(value) && value >= 0) ||
    stats.total !== stats.scheduled + stats.waiting + stats.inConsultation + stats.completed + stats.cancelled ||
    stats.waitSampleCount > stats.total ||
    (stats.waitSampleCount === 0 ? stats.averageWaitMinutes !== null : typeof stats.averageWaitMinutes !== 'number' || !Number.isFinite(stats.averageWaitMinutes) || stats.averageWaitMinutes < 0)) {
    throw new Error('Invalid daily statistics response');
  }
  return stats;
}
