import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading';
import { demoReadOnly, initialWorkspaceDay } from '../config/demo';
import QueueList from '../components/queue/QueueList';
import { listQueue } from '../api/queue';
import { updateAppointmentStatus } from '../api/appointments';
import { describeApiError } from '../api/client';
import { johannesburgToday, validDay } from '../utils/dates';
import type { AppointmentStatus, QueueEntry } from '../types/clinic';

export default function QueuePage() {
  const [day, setDay] = useState(initialWorkspaceDay);
  const [entries, setEntries] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [revision, setRevision] = useState(0);

  function refresh() {
    setLoading(true); setError(''); setRevision(value => value + 1);
  }
  useEffect(() => {
    if (!validDay(day)) return;
    const controller = new AbortController();
    void listQueue(day, controller.signal).then(data => {
      if (!controller.signal.aborted) setEntries(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(describeApiError(error));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [day, revision]);

  function changeDay(value: string) {
    if (value === day) return;
    setDay(value); setEntries([]); setError(''); setActionError(''); setLoading(validDay(value));
  }
  async function changeStatus(id: string, status: AppointmentStatus) {
    if (demoReadOnly || busy || loading) return;
    setBusy(true); setActionError('');
    try { await updateAppointmentStatus(id, status); }
    catch (error) { setActionError(describeApiError(error)); }
    finally { setBusy(false); refresh(); }
  }

  return <>
    <PageHeading eyebrow="CLINIC OPERATIONS" title="Patient queue" description={demoReadOnly ? "View fictional visits in check-in order and active consultations." : "Manage fictional visits in check-in order and complete consultations."} />
    <div className="panel date-toolbar">
      <label htmlFor="queue-date">Queue date (SAST)</label>
      <input id="queue-date" type="date" min="2000-01-01" max="2099-12-31" value={day} disabled={busy} onChange={event => changeDay(event.target.value)} />
      <button type="button" className="secondary-button" disabled={busy} onClick={() => changeDay(johannesburgToday())}>Today</button>
      <button type="button" className="secondary-button" disabled={busy || loading || !validDay(day)} onClick={refresh}><RefreshCw size={16} aria-hidden="true" /> Refresh</button>
    </div>
    <p className="field-hint">{demoReadOnly ? "The seeded queue shows waiting and active visits for the selected day. Use Refresh to reload the stored records." : <>Check patients in from <Link to="/appointments" className="inline-link">Appointments</Link>. The queue refreshes after your actions; use Refresh for changes made elsewhere. Fictional records only.</>}</p>
    {actionError && <p className="notice" role="alert">{actionError}</p>}
    {!validDay(day) ? <p className="notice" role="alert">Select a valid date between 2000 and 2099.</p> : loading ? <p role="status">Loading queue…</p> : error ? <p role="alert" className="notice">{error}</p> : <QueueList entries={entries} busy={busy} onChangeStatus={changeStatus} />}
  </>;
}
