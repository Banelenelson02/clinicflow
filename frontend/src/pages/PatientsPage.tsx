import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import PageHeading from '../components/ui/PageHeading';
import { demoReadOnly } from '../config/demo';
import PatientForm from '../components/patients/PatientForm';
import PatientTable from '../components/patients/PatientTable';
import { listPatients } from '../api/patients';
import { describeApiError } from '../api/client';
import type { Patient } from '../types/clinic';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  function refresh() {
    setLoading(true);
    setError('');
    setRevision(value => value + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    void listPatients(controller.signal).then(data => {
      if (!controller.signal.aborted) setPatients(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(describeApiError(error));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [revision]);

  return <>
    <PageHeading eyebrow="CLINIC OPERATIONS" title="Patients" description={demoReadOnly ? "Explore fictional patients in the clinic directory." : "Register and view fictional patients in the clinic directory."} />
    <p className="notice" role="note">Educational demo only. Never enter real patient information or medical records.</p>
    <div className={demoReadOnly ? "readonly-grid" : "patient-grid"}>
      {!demoReadOnly && <PatientForm onRegistered={refresh} disabled={loading || Boolean(error)} />}
      <section className="panel" aria-labelledby="directory-heading">
        <div className="panel-heading"><div><h2 id="directory-heading">Patient directory</h2><p>{loading || error ? 'Stored demo records' : patients.length + ' registered demo patient' + (patients.length === 1 ? '' : 's')}</p></div><button type="button" className="secondary-button" onClick={refresh} disabled={loading}><RefreshCw size={16} aria-hidden="true" /> Refresh</button></div>
        {loading ? <p role="status">Loading patients…</p> : error ? <p className="notice" role="alert">{error}</p> : <PatientTable patients={patients} />}
      </section>
    </div>
  </>;
}
