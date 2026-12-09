import { render, screen, fireEvent, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DailyActivity from './DailyActivity';
import { getDailyStats } from '../../api/stats';
import type { DailyStats } from '../../types/clinic';

vi.mock('../../api/stats', () => ({ getDailyStats: vi.fn() }));
const get = vi.mocked(getDailyStats);
const empty = (date: string): DailyStats => ({ date, total: 0, scheduled: 0, waiting: 0, inConsultation: 0, completed: 0, cancelled: 0, averageWaitMinutes: null, waitSampleCount: 0 });
beforeEach(() => { get.mockReset(); get.mockImplementation(async date => empty(date)); });
describe('daily activity', () => {
  it('displays zero counts and distinguishes unmeasured wait from zero minutes', async () => {
    render(<DailyActivity />);
    expect(await screen.findByText('No appointments on this date.')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Average wait' })).getByText('Not measured')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Total appointments' })).getByText('0')).toBeInTheDocument();
  });
  it('shows stored counts and measured average waiting time', async () => {
    get.mockImplementation(async date => ({ ...empty(date), total: 3, waiting: 1, completed: 2, averageWaitMinutes: 12.5, waitSampleCount: 2 }));
    render(<DailyActivity />);
    expect(await screen.findByText('12.5 min')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Completed visits' })).getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Appointment status breakdown')).toBeInTheDocument();
  });
  it('queries the selected date and supports manual refresh', async () => {
    render(<DailyActivity />);
    await screen.findByText('No appointments on this date.');
    fireEvent.change(screen.getByLabelText('Activity date (SAST)'), { target: { value: '2090-06-12' } });
    await screen.findByText('No appointments on this date.');
    expect(get).toHaveBeenLastCalledWith('2090-06-12', expect.any(AbortSignal));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh activity' }));
    await screen.findByText('No appointments on this date.');
    expect(get).toHaveBeenCalledTimes(3);
  });
  it('does not substitute zero statistics for a failed API request', async () => {
    get.mockRejectedValueOnce(new Error('Offline'));
    render(<DailyActivity />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Daily activity unavailable.');
    expect(screen.queryByRole('group', { name: 'Total appointments' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh activity' }));
    expect(await screen.findByText('No appointments on this date.')).toBeInTheDocument();
  });
  it('displays a measured zero-minute wait as a valid observation', async () => {
    get.mockImplementation(async date => ({ ...empty(date), total: 1, completed: 1, averageWaitMinutes: 0, waitSampleCount: 1 }));
    render(<DailyActivity />);
    expect(await screen.findByText('0.0 min')).toBeInTheDocument();
  });
});
