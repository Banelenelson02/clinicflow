import { useEffect, useState } from 'react';
import { Activity, Database, RefreshCw } from 'lucide-react';
import { getSystemStatus, type SystemStatus } from '../../api/system';

export default function SystemHealth() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getSystemStatus(controller.signal).then(result => {
      if (!controller.signal.aborted) setStatus(result);
    }).catch(() => {
      if (!controller.signal.aborted) setStatus({ api: false, database: false });
    });
    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setStatus(null);
    setAttempt(value => value + 1);
  }

  return (
    <section className="panel" aria-labelledby="system-heading">
      <div className="panel-heading"><div><h2 id="system-heading">System health</h2><p>Live checks against the Express API.</p></div><button className="secondary-button" type="button" onClick={refresh} disabled={status === null}><RefreshCw size={16} aria-hidden="true" /> Refresh</button></div>
      <div role="status" aria-live="polite" className="health-list">
        {[{ name: 'Express API', icon: Activity, ready: status?.api }, { name: 'MongoDB connection', icon: Database, ready: status?.database }].map(({ name, icon: Icon, ready }) =>
          <div className="health-row" key={name}><span className="health-icon"><Icon size={20} aria-hidden="true" /></span><strong>{name}</strong><span className={'state-chip ' + (ready === true ? 'state-ready' : ready === false ? 'state-offline' : '')}>{ready === undefined ? 'Checking' : ready ? 'Connected' : 'Unavailable'}</span></div>)}
      </div>
      {status && (!status.api || !status.database) && <p className="notice" role="note">The backend or database is unavailable. Start both services and refresh this panel.</p>}
    </section>
  );
}
