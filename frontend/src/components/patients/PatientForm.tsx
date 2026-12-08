import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { createPatient } from '../../api/patients';
import { describeApiError } from '../../api/client';

export default function PatientForm({ onRegistered, disabled = false }: { onRegistered: () => void; disabled?: boolean }) {
  const [displayName, setDisplayName] = useState('');
  const [demoReference, setDemoReference] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || disabled) return;
    setError('');
    setSuccess('');
    const name = displayName.trim();
    const reference = demoReference.trim().toUpperCase();
    if (!/^Demo Patient [0-9]{1,12}$/.test(name) || !/^DEMO-[0-9]{1,12}$/.test(reference)) {
      setError('Use Demo Patient followed by digits, and a DEMO- reference followed by digits.');
      return;
    }
    setPending(true);
    try {
      const patient = await createPatient({ displayName: name, demoReference: reference });
      setDisplayName('');
      setDemoReference('');
      setSuccess(patient.displayName + ' registered successfully.');
      onRegistered();
    } catch (error) {
      setError(describeApiError(error));
    } finally {
      setPending(false);
    }
  }
  return <section className="panel" aria-labelledby="register-heading">
    <div className="panel-heading"><div><h2 id="register-heading">Register patient</h2><p>Create a fictional patient record.</p></div><span className="feature-icon"><UserPlus size={21} aria-hidden="true" /></span></div>
    <form onSubmit={submit} className="patient-form">
      <label htmlFor="displayName">Fictional display name</label>
      <input id="displayName" value={displayName} onChange={event => setDisplayName(event.target.value)} placeholder="Demo Patient 01" required maxLength={25} disabled={pending} />
      <p className="field-hint">Use Demo Patient followed by a number, not a real name.</p>
      <label htmlFor="demoReference">Demo reference</label>
      <input id="demoReference" value={demoReference} onChange={event => setDemoReference(event.target.value)} placeholder="DEMO-001" required maxLength={17} disabled={pending} />
      <p className="field-hint">A unique DEMO- reference followed by up to 12 digits.</p>
      <button type="submit" className="primary-button" disabled={pending || disabled}>{pending ? 'Registering…' : 'Register patient'}</button>
      {error && <p role="alert" className="notice">{error}</p>}
      {success && <p role="status" className="success-message">{success}</p>}
    </form>
  </section>;
}
