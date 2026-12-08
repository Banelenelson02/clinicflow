import { ArrowUpRight, CalendarDays, ClipboardList, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading';
import SystemHealth from '../components/ui/SystemHealth';

const features = [
  { title: 'Patients', subtitle: 'Register fictional patients and manage the patient directory.', icon: UsersRound, to: '/patients' },
  { title: 'Appointments', subtitle: 'Schedule visits and check patients in on arrival.', icon: CalendarDays, to: '/appointments' },
  { title: 'Patient queue', subtitle: 'Follow visits from waiting to consultation and completion.', icon: ClipboardList, to: '/queue' },
];

export default function DashboardPage() {
  return <>
    <PageHeading eyebrow="CLINIC OVERVIEW" title="Every visit starts here." description="A single workspace for managing the flow of patients through a clinic." />
    <section className="hero-panel"><div><span className="hero-kicker">CLINICFLOW / MVP</span><h2>Built around the patient journey.</h2><p>Registration, booking and queue management will come together in one simple operational workflow.</p></div><div className="journey" aria-label="Planned patient journey">{['Register', 'Schedule', 'Check in', 'Consult'].map((step, i) => <span key={step}><small>0{i + 1}</small>{step}</span>)}</div></section>
    <section aria-label="Clinic workflows" className="feature-grid">{features.map(({ title, subtitle, icon: Icon, to }) => <Link key={to} to={to} className="feature-card"><div className="feature-card-top"><span className="feature-icon"><Icon size={23} aria-hidden="true" /></span><ArrowUpRight size={19} aria-hidden="true" /></div><h2>{title}</h2><p>{subtitle}</p><span className="planned-label">{to === '/patients' ? 'Registration available' : to === '/appointments' ? 'Booking available' : 'Planned workflow'}</span></Link>)}</section>
    <SystemHealth />
    <section className="panel metrics-panel"><div className="panel-heading"><div><h2>Daily activity</h2><p>Operational metrics will appear once the statistics API is implemented.</p></div><span className="planned-label">Not available yet</span></div><div className="metrics-grid">{['Scheduled visits', 'Waiting', 'In consultation', 'Average wait'].map(label => <div className="metric" key={label}><span>{label}</span><strong aria-label="Not available">—</strong></div>)}</div></section>
  </>;
}
