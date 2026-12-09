import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import QueuePage from './QueuePage';
import { listQueue } from '../api/queue';
import { updateAppointmentStatus } from '../api/appointments';
import type { QueueEntry } from '../types/clinic';

vi.mock('../api/queue', () => ({ listQueue: vi.fn() }));
vi.mock('../api/appointments', () => ({ updateAppointmentStatus: vi.fn() }));
const list = vi.mocked(listQueue);
const change = vi.mocked(updateAppointmentStatus);
const waiting: QueueEntry = { id: 'visit-id', patientId: 'patient-id', patientDisplayName: 'Demo Patient 01', scheduledAt: '2026-12-12T07:00:00Z', status: 'waiting', checkedInAt: '2026-12-12T07:01:00Z', consultationStartedAt: null, completedAt: null, createdAt: '2026-12-12T00:00:00Z' };
const active: QueueEntry = { ...waiting, status: 'in_consultation', consultationStartedAt: '2026-12-12T07:03:00Z' };

function openPage() { return render(<MemoryRouter><QueuePage /></MemoryRouter>); }
beforeEach(() => { list.mockReset(); change.mockReset(); list.mockResolvedValue([]); change.mockResolvedValue(active); });

describe('patient queue', () => {
  it('starts and completes a visit using the API and reloads the queue', async () => {
    list.mockResolvedValueOnce([waiting]).mockResolvedValueOnce([active]).mockResolvedValueOnce([]);
    openPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start consultation' }));
    expect(change).toHaveBeenCalledWith(waiting.id, 'in_consultation');
    fireEvent.click(await screen.findByRole('button', { name: 'Complete visit' }));
    expect(change).toHaveBeenLastCalledWith(waiting.id, 'completed');
    expect(await screen.findByText('No patients in consultation.')).toBeInTheDocument();
    expect(screen.getByText('No patients waiting.')).toBeInTheDocument();
  });
  it('shows only permitted controls for each status', async () => {
    list.mockResolvedValue([waiting, { ...active, id: 'visit-2' }]);
    openPage();
    const waitingColumn = await screen.findByRole('region', { name: 'Waiting' });
    const activeColumn = screen.getByRole('region', { name: 'In consultation' });
    expect(within(waitingColumn).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
    expect(within(activeColumn).queryByRole('button', { name: 'Cancel booking' })).toBeNull();
  });
  it('refreshes after a failed status change and shows the error', async () => {
    list.mockResolvedValue([waiting]);
    change.mockRejectedValueOnce(new Error('Conflict'));
    openPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start consultation' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred.');
    expect(await screen.findByRole('button', { name: 'Start consultation' })).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
  });
  it('loads the chosen date', async () => {
    openPage();
    await screen.findByText('No patients waiting.');
    fireEvent.change(screen.getByLabelText('Queue date (SAST)'), { target: { value: '2026-12-12' } });
    await screen.findByText('No patients waiting.');
    expect(list).toHaveBeenLastCalledWith('2026-12-12', expect.any(AbortSignal));
  });
});
