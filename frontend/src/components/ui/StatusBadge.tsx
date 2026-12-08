import type { AppointmentStatus } from '../../types/clinic';
const labels: Record<AppointmentStatus, string> = {
  scheduled: 'Scheduled', waiting: 'Waiting', in_consultation: 'In consultation', completed: 'Completed', cancelled: 'Cancelled',
};
export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={'state-chip appointment-status status-' + status}>{labels[status] ?? 'Unknown'}</span>;
}
