import { useState, type FormEvent } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createAppointment } from '../../api/appointments';
import { describeApiError } from '../../api/client';
import { bookingTimestamp } from '../../utils/dates';
import type { Patient } from '../../types/clinic';

export default function AppointmentForm({ patients, day, disabled, onBooked, onPending }: {
  patients: Patient[]; day: string; disabled: boolean; onBooked: () => void; onPending: (pending: boolean) => void;
}) {
  const [patientId, setPatientId] = useState('');
  const [time, setTime] = useState('09:00');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || disabled) return;
    setError('');
    setSuccess('');
    if (!patients.some(patient => patient.id === patientId)) {
      setError('Select a registered demo patient.');
      return;
    }
    let scheduledAt: string;
    try { scheduledAt = bookingTimestamp(day, time); }
    catch { setError('Choose a valid date and time.'); return; }
    setPending(true);
    onPending(true);
    try {
      await createAppointment({ patientId, scheduledAt });
      setSuccess('Appointment booked successfully.');
      setPatientId('');
      onBooked();
    } catch (error) {
      setError(describeApiError(error));
    } finally {
      setPending(false);
      onPending(false);
    }
  }
  return <section className="panel" aria-labelledby="booking-heading">
    <div className="panel-heading"><div><h2 id="booking-heading">Book appointment</h2><p>Schedule a visit for {day || 'the selected date'}.</p></div><span className="feature-icon"><CalendarPlus size={21} aria-hidden="true" /></span></div>
    {patients.length === 0 && !disabled && <p className="notice">No registered patients. <Link className="inline-link" to="/patients">Register a demo patient first.</Link></p>}
    <form className="patient-form" onSubmit={submit}>
      <label htmlFor="appointment-patient">Patient</label>
      <select id="appointment-patient" required value={patientId} disabled={disabled || pending} onChange={event => setPatientId(event.target.value)}>
        <option value="">Select a demo patient</option>
        {patients.map(patient => <option key={patient.id} value={patient.id}>{patient.displayName} ({patient.demoReference})</option>)}
      </select>
      <label htmlFor="appointment-time">Visit time (SAST)</label>
      <input id="appointment-time" type="time" required value={time} onChange={event => setTime(event.target.value)} disabled={disabled || pending} />
      <p className="field-hint">Appointments use South African time (UTC+02:00).</p>
      <button className="primary-button" type="submit" disabled={disabled || pending || patients.length === 0}>{pending ? 'Booking…' : 'Book appointment'}</button>
      {error && <p className="notice" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}
    </form>
  </section>;
}
