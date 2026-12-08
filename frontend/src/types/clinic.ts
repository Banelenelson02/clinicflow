export type AppointmentStatus = 'scheduled' | 'waiting' | 'in_consultation' | 'completed' | 'cancelled';

export interface Patient {
  id: string;
  displayName: string;
  demoReference: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  scheduledAt: string;
  status: AppointmentStatus;
  checkedInAt: string | null;
  consultationStartedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface QueueEntry extends Appointment {
  patientDisplayName: string;
}

export interface DailyStats {
  date: string;
  total: number;
  scheduled: number;
  waiting: number;
  inConsultation: number;
  completed: number;
  cancelled: number;
  averageWaitMinutes: number | null;
  waitSampleCount: number;
}

export interface ApiResponse<T> { data: T }
export interface ApiErrorResponse { error: { code: string; message: string } }
