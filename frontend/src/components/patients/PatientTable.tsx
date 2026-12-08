import type { Patient } from '../../types/clinic';

const dateFormat = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeZone: 'Africa/Johannesburg' });

export default function PatientTable({ patients }: { patients: Patient[] }) {
  if (patients.length === 0) return <p className="empty-state">No demo patients yet. Register your first fictional patient.</p>;
  return <div className="patient-table-wrap"><table className="patient-table">
    <thead><tr><th scope="col">Patient</th><th scope="col">Reference</th><th scope="col">Registered</th></tr></thead>
    <tbody>{patients.map(patient => <tr key={patient.id}><td>{patient.displayName}</td><td>{patient.demoReference}</td><td>{dateFormat.format(new Date(patient.createdAt))}</td></tr>)}</tbody>
  </table></div>;
}
