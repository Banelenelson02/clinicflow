import { Activity, CalendarDays, ClipboardList, HeartPulse, LayoutDashboard, ShieldCheck, UsersRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { demoReadOnly } from '../../config/demo';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/patients', label: 'Patients', icon: UsersRound },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/queue', label: 'Patient queue', icon: ClipboardList },
];

export default function AppLayout() {
  return (
    <div className="workspace">
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to content</a>
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><HeartPulse size={25} aria-hidden="true" /></span><div><strong>ClinicFlow<span className="brand-dot">.</span></strong><small>CLINIC WORKSPACE</small></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="navigation">
          {links.map(({ to, label, icon: Icon }) => <NavLink end={to === '/'} key={to} to={to} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}><Icon size={19} aria-hidden="true" /><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Demo workspace</strong><p>Fictional records only. Not for clinical use.</p></div></div>
      </aside>
      <div className="workspace-main">
        <header className="topbar"><span className="topbar-label"><Activity size={17} aria-hidden="true" /> Operations console</span><span className="demo-pill"><span /> {demoReadOnly ? 'Read-only demo' : 'Development preview'}</span></header>
        <main id="main-content" tabIndex={-1} className="main-content">{demoReadOnly && <p className="notice" role="note">Public portfolio demo. All records are fictional. Changes are disabled here; run the project locally to try the full workflow.</p>}<Outlet /></main>
        <footer className="workspace-footer">ClinicFlow · Educational portfolio prototype</footer>
      </div>
    </div>
  );
}
