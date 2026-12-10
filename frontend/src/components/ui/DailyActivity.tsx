import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { initialWorkspaceDay } from '../../config/demo';
import { getDailyStats } from '../../api/stats';
import { describeApiError } from '../../api/client';
import { johannesburgToday, validDay } from '../../utils/dates';
import type { DailyStats } from '../../types/clinic';

const categories = [
  { label: 'Scheduled', key: 'scheduled', color: 'scheduled' },
  { label: 'Waiting', key: 'waiting', color: 'waiting' },
  { label: 'In consultation', key: 'inConsultation', color: 'in_consultation' },
  { label: 'Completed', key: 'completed', color: 'completed' },
  { label: 'Cancelled', key: 'cancelled', color: 'cancelled' },
] as const;

function ActivityMetrics({ stats }: { stats: DailyStats }) {
  const metrics = [
    { label: 'Total appointments', value: stats.total },
    { label: 'Scheduled visits', value: stats.scheduled },
    { label: 'Waiting', value: stats.waiting },
    { label: 'In consultation', value: stats.inConsultation },
    { label: 'Completed visits', value: stats.completed },
    { label: 'Cancelled visits', value: stats.cancelled },
    { label: 'Average wait', value: stats.averageWaitMinutes === null ? 'Not measured' : stats.averageWaitMinutes.toFixed(1) + ' min' },
  ];
  return <>
    <div className="activity-metrics">{metrics.map(metric => <div key={metric.label} className="metric" role="group" aria-label={metric.label}>
      <span>{metric.label}</span><strong>{metric.value}</strong>
    </div>)}</div>
    <p className="field-hint activity-hint">Average wait uses {stats.waitSampleCount} valid check-in-to-consultation observation{stats.waitSampleCount === 1 ? '' : 's'}. Patients still waiting are excluded.</p>
    {stats.total === 0 ? <p className="empty-state">No appointments on this date.</p> : <div className="activity-breakdown">
      <h3>Appointment status breakdown</h3>
      {categories.map(category => <div className="activity-bar-row" key={category.key}>
        <span>{category.label}</span>
        <div className="activity-track" aria-hidden="true"><div className={'activity-fill activity-' + category.color} style={{ width: (stats[category.key] / stats.total * 100) + '%' }} /></div>
        <strong>{stats[category.key]}</strong>
      </div>)}
    </div>}
  </>;
}

export default function DailyActivity() {
  const [date, setDate] = useState(initialWorkspaceDay);
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  function refresh() {
    setLoading(true); setError(''); setStats(null); setRevision(value => value + 1);
  }
  function changeDate(value: string) {
    if (value === date) return;
    setDate(value); setStats(null); setError(''); setLoading(validDay(value));
  }
  useEffect(() => {
    if (!validDay(date)) return;
    const controller = new AbortController();
    void getDailyStats(date, controller.signal).then(data => {
      if (!controller.signal.aborted) setStats(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(describeApiError(error));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [date, revision]);

  return <section className="panel metrics-panel" aria-labelledby="activity-heading">
    <div className="panel-heading"><div><h2 id="activity-heading">Daily activity</h2><p>Calculated from stored fictional appointments on the selected Johannesburg calendar day.</p></div></div>
    <div className="date-toolbar activity-toolbar">
      <label htmlFor="activity-date">Activity date (SAST)</label>
      <input id="activity-date" type="date" min="2000-01-01" max="2099-12-31" value={date} onChange={event => changeDate(event.target.value)} />
      <button type="button" className="secondary-button" onClick={() => changeDate(johannesburgToday())}>Today</button>
      <button type="button" className="secondary-button" onClick={refresh} disabled={loading || !validDay(date)}><RefreshCw size={16} aria-hidden="true" /> Refresh activity</button>
    </div>
    {!validDay(date) ? <p role="alert" className="notice">Choose a valid calendar date between 2000 and 2099.</p>
      : loading ? <p role="status">Loading daily activity…</p>
      : error ? <p role="alert" className="notice">Daily activity unavailable. {error}</p>
      : stats ? <ActivityMetrics stats={stats} /> : null}
  </section>;
}
