import { demoReadOnly } from '../../config/demo';
import type { AppointmentStatus, QueueEntry } from '../../types/clinic';
import { formatVisitTime } from '../../utils/dates';
import StatusBadge from '../ui/StatusBadge';

export default function QueueList({ entries, busy, onChangeStatus }: {
  entries: QueueEntry[]; busy: boolean; onChangeStatus: (id: string, status: AppointmentStatus) => void;
}) {
  return <div className="queue-grid">
    {(['waiting', 'in_consultation'] as const).map(status => {
      const people = entries.filter(entry => entry.status === status);
      const title = status === 'waiting' ? 'Waiting' : 'In consultation';
      return <section className="panel" key={status} aria-label={title}>
        <div className="panel-heading"><div><h2>{title}</h2><p>{people.length} active visit{people.length === 1 ? '' : 's'}</p></div><span className="state-chip">{people.length}</span></div>
        {people.length === 0 ? <p className="empty-state">No patients {status === 'waiting' ? 'waiting' : 'in consultation'}.</p> : people.map((entry, index) =>
          <article className="queue-card" key={entry.id} aria-label={entry.patientDisplayName + ' appointment at ' + formatVisitTime(entry.scheduledAt)}>
            <div className="queue-card-top"><strong>{entry.patientDisplayName}</strong><StatusBadge status={entry.status} /></div>
            <p className="field-hint">Scheduled {formatVisitTime(entry.scheduledAt)} · Checked in {entry.checkedInAt ? formatVisitTime(entry.checkedInAt) : '—'}</p>
            {status === 'waiting' && <p className="field-hint">Queue position {index + 1}</p>}
            {status === 'in_consultation' && entry.consultationStartedAt && <p className="field-hint">Consultation started {formatVisitTime(entry.consultationStartedAt)}</p>}
            {!demoReadOnly && <div className="visit-actions">
              <button type="button" className="primary-button" disabled={busy} onClick={() => onChangeStatus(entry.id, status === 'waiting' ? 'in_consultation' : 'completed')}>{status === 'waiting' ? 'Start consultation' : 'Complete visit'}</button>
              {status === 'waiting' && <button type="button" className="secondary-button" disabled={busy} onClick={() => onChangeStatus(entry.id, 'cancelled')}>Cancel booking</button>}
            </div>}
          </article>
        )}
      </section>;
    })}
  </div>;
}
