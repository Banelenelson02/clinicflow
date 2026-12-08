import axios from 'axios';
import type { ApiErrorResponse } from '../types/clinic';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: 6000,
  headers: { Accept: 'application/json' },
});

export function describeApiError(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
    if (!error.response) return 'Cannot reach the API. Check your connection.';
    if (error.response.status === 503) return 'The service is temporarily unavailable.';
    if (error.response.status >= 500) return 'The server could not complete the request.';
    const message = error.response.data?.error?.message;
    return typeof message === 'string' ? message : 'Request could not be completed.';
  }
  return 'An unexpected error occurred.';
}
