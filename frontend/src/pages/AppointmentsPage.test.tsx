import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppointmentsPage from './AppointmentsPage';
import { listPatients } from '../api/patients';
import { listAppointments, createAppointment } from '../api/appointments';
import { johannesburgToday, bookingTimestamp } from '../utils/dates';
import type { Appointment } from '../types/clinic';

vi.mock('../api/patients', () => ({ listPatients: vi.fn() }));
vi.mock('../api/appointments', () => ({ listAppointments: vi.fn(), createAppointment: vi.fn() }));
const patients = vi.mocked(listPatients);
const list = vi.mocked(listAppointments);
const create = vi.mocked(createAppointment);
const person = { id: 'demo-id', displayName: 'Demo Patient 01', demoReference: 'DEMO-001', createdAt: '2026-12-09T00:00:00Z' };
const visit: Appointment = { id: 'visit-id', patientId: person.id, scheduledAt: new Date(bookingTimestamp(johannesburgToday(), '09:00')).toISOString(), status: 'scheduled', checkedInAt: null, consultationStartedAt: null, completedAt: null, createdAt: '2026-12-09T00:00:00Z' };

function openPage() { return render(<MemoryRouter><AppointmentsPage /></MemoryRouter>); }
beforeEach(() => {
  patients.mockReset(); list.mockReset(); create.mockReset();
  patients.mockResolvedValue([person]); list.mockResolvedValue([]); create.mockResolvedValue(visit);
});
describe('appointment scheduling', () => {
  it('books a registered patient and refreshes the daily schedule', async () => {
    list.mockResolvedValueOnce([]).mockResolvedValueOnce([visit]);
    openPage();
    await screen.findByText('No appointments scheduled for this day.');
    fireEvent.change(screen.getByLabelText('Patient'), { target: { value: person.id } });
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));
    expect(await screen.findByText('Appointment booked successfully.')).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: person.displayName })).toBeInTheDocument();
    expect(create).toHaveBeenCalledWith({ patientId: person.id, scheduledAt: bookingTimestamp(johannesburgToday(), '09:00') });
  });
  it('loads the selected calendar date', async () => {
    openPage();
    await screen.findByText('No appointments scheduled for this day.');
    fireEvent.change(screen.getByLabelText('Schedule date (SAST)'), { target: { value: '2026-12-12' } });
    await screen.findByText('No appointments scheduled for this day.');
    expect(list).toHaveBeenLastCalledWith('2026-12-12', expect.any(AbortSignal));
  });
  it('requires a registered patient before booking', async () => {
    patients.mockResolvedValue([]);
    openPage();
    expect(await screen.findByText('Register a demo patient first.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book appointment' })).toBeDisabled();
  });
  it('preserves the patient selection if booking fails', async () => {
    create.mockRejectedValueOnce(new Error('Booking failed'));
    openPage();
    await screen.findByText('No appointments scheduled for this day.');
    fireEvent.change(screen.getByLabelText('Patient'), { target: { value: person.id } });
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred.');
    expect(screen.getByLabelText('Patient')).toHaveValue(person.id);
  });
});
