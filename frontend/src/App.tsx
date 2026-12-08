import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import PlannedPage from './pages/PlannedPage';

export default function App() {
  return <Routes><Route element={<AppLayout />}>
    <Route index element={<DashboardPage />} />
    <Route path="patients" element={<PlannedPage title="Patients" description="Manage the fictional patient directory." steps={['Register a fictional patient', 'Validate the demo reference', 'View the patient directory']} />} />
    <Route path="appointments" element={<PlannedPage title="Appointments" description="Coordinate clinic visits for the selected day." steps={['Select a registered patient', 'Choose a visit date and time', 'Check in on arrival']} />} />
    <Route path="queue" element={<PlannedPage title="Patient queue" description="Follow the progress of clinic visits." steps={['Waiting', 'In consultation', 'Completed']} />} />
    <Route path="*" element={<PlannedPage title="Page not found" description="The requested page does not exist." steps={['Return to the overview']} />} />
  </Route></Routes>;
}
