import { api } from './client';
import type { ApiResponse } from '../types/clinic';

export interface SystemStatus { api: boolean; database: boolean }

export async function getSystemStatus(signal?: AbortSignal): Promise<SystemStatus> {
  // HTTP success alone is insufficient: a static host might serve index.html.
  const [health, ready] = await Promise.allSettled([
    api.get<ApiResponse<{ status: string; service: string }>>('/health', { signal }),
    api.get<ApiResponse<{ status: string; database: string }>>('/ready', { signal }),
  ]);
  const apiOnline = health.status === 'fulfilled' &&
    health.value.data?.data?.status === 'ok' &&
    health.value.data?.data?.service === 'clinicflow-backend';
  return {
    api: apiOnline,
    database: apiOnline && ready.status === 'fulfilled' &&
      ready.value.data?.data?.status === 'ready' &&
      ready.value.data?.data?.database === 'connected',
  };
}
