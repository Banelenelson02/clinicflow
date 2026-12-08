import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import PageHeading from '../components/ui/PageHeading';
import AppointmentForm from '../components/appointments/AppointmentForm';
import AppointmentTable from '../components/appointments/AppointmentTable';
import { listPatients } from '../api/patients';
import { listAppointments } from '../api/appointments';
import { describeApiError } from '../api/client';
import { johannesburgToday, validDay } from '../utils/dates';
import type { Appointment, Patient } from '../types/clinic';

export default function AppointmentsPage() {
  const [day, setDay] = useState(johannesburgToday);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  function refresh() {
    setLoading(true);
    setError('');
    setRevision(value => value + 1);
  }

  useEffect(() => {
    if (!validDay(day)) return;
    const controller = new AbortController();
    void Promise.all([listPatients(controller.signal), listAppointments(day, controller.signal)]).then(([people, visits]) => {
      if (!controller.signal.aborted) { setPatients(people); setAppointments(visits); }
    }).catch(error => {
      if (!controller.signal.aborted) setError(describeApiError(error));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [day, revision]);

  function changeDay(value: string) {
    if (value === day) return;
    setDay(value);
    setError('');
    setLoading(validDay(value));
    setAppointments([]);
  }

  return <>
    <PageHeading eyebrow="CLINIC OPERATIONS" title="Appointments" description="Schedule fictional patient visits and review the daily clinic schedule." />
    <div className="panel date-toolbar"><label htmlFor="schedule-date">Schedule date (SAST)</label><input id="schedule-date" type="date" min="2000-01-01" max="2099-12-31" value={day} disabled={booking} onChange={event => changeDay(event.target.value)} /><button type="button" className="secondary-button" onClick={() => changeDay(johannesburgToday())} disabled={booking}>Today</button></div>
    {!validDay(day) && <p className="notice" role="alert">Select a valid date between 2000 and 2099.</p>}
    <div className="patient-grid">
      <AppointmentForm key={day} patients={patients} day={day} disabled={loading || Boolean(error) || !validDay(day)} onBooked={refresh} onPending={setBooking} />
      <section className="panel" aria-labelledby="schedule-heading">
        <div className="panel-heading"><div><h2 id="schedule-heading">Daily schedule</h2><p>{loading || error || !validDay(day) ? 'Stored demo bookings' : appointments.length + ' appointment' + (appointments.length === 1 ? '' : 's')}</p></div><button className="secondary-button" type="button" onClick={refresh} disabled={loading || booking || !validDay(day)}><RefreshCw size={16} aria-hidden="true" /> Refresh</button></div>
        {!validDay(day) ? <p>Choose a schedule date.</p> : loading ? <p role="status">Loading appointments…</p> : error ? <p role="alert" className="notice">{error}</p> : <AppointmentTable appointments={appointments} patients={patients} />}
      </section>
    </div>
  </>;
}
