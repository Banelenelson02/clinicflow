import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import PlannedPage from './pages/PlannedPage';
import PatientsPage from './pages/PatientsPage';
import AppointmentsPage from './pages/AppointmentsPage';

export default function App() {
  return <Routes><Route element={<AppLayout />}>
    <Route index element={<DashboardPage />} />
    <Route path="patients" element={<PatientsPage />} />
    <Route path="appointments" element={<AppointmentsPage />} />
    <Route path="queue" element={<PlannedPage title="Patient queue" description="Follow the progress of clinic visits." steps={['Waiting', 'In consultation', 'Completed']} />} />
    <Route path="*" element={<PlannedPage title="Page not found" description="The requested page does not exist." steps={['Return to the overview']} />} />
  </Route></Routes>;
}
