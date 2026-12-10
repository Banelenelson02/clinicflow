import { demoReadOnly } from '../../config/demo';
import type { Appointment, AppointmentStatus, Patient } from '../../types/clinic';
import { formatVisitTime } from '../../utils/dates';
import StatusBadge from '../ui/StatusBadge';

export default function AppointmentTable({ appointments, patients, busy = false, onChangeStatus }: {
  appointments: Appointment[]; patients: Patient[]; busy?: boolean;
  onChangeStatus: (id: string, status: AppointmentStatus) => void;
}) {
  if (appointments.length === 0) return <p className="empty-state">No appointments scheduled for this day.</p>;
  const names = new Map(patients.map(patient => [patient.id, patient.displayName]));
  return <div className="patient-table-wrap"><table className="patient-table">
    <thead><tr><th scope="col">Time (SAST)</th><th scope="col">Patient</th><th scope="col">Status</th>{!demoReadOnly && <th scope="col">Actions</th>}</tr></thead>
    <tbody>{appointments.map(appointment => <tr key={appointment.id}>
      <td>{formatVisitTime(appointment.scheduledAt)}</td>
      <td>{names.get(appointment.patientId) ?? 'Unknown demo patient'}</td>
      <td><StatusBadge status={appointment.status} /></td>
      {!demoReadOnly && <td><div className="visit-actions">
        {appointment.status === 'scheduled' && <button type="button" className="secondary-button" disabled={busy} onClick={() => onChangeStatus(appointment.id, 'waiting')}>Check in</button>}
        {(appointment.status === 'scheduled' || appointment.status === 'waiting') && <button type="button" className="secondary-button" disabled={busy} onClick={() => onChangeStatus(appointment.id, 'cancelled')}>Cancel booking</button>}
        {appointment.status === 'in_consultation' || appointment.status === 'waiting' ? <span className="field-hint">Manage in queue</span> : null}
      </div></td>}
    </tr>)}</tbody>
  </table></div>;
}
