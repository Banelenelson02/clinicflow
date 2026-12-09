import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { getSystemStatus } from './api/system';

vi.mock('./api/queue', () => ({ listQueue: vi.fn().mockResolvedValue([]) }));
vi.mock('./api/system', () => ({ getSystemStatus: vi.fn() }));
const mockStatus = vi.mocked(getSystemStatus);
function openApp(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
beforeEach(() => { mockStatus.mockReset(); mockStatus.mockResolvedValue({ api: true, database: true }); });

describe('ClinicFlow workspace', () => {
  it('renders the dashboard and live system status', async () => {
    openApp();
    expect(screen.getByRole('heading', { name: 'Every visit starts here.' })).toBeInTheDocument();
    expect(await screen.findAllByText('Connected')).toHaveLength(2);
    expect(screen.getAllByLabelText('Not available')).toHaveLength(4);
  });
  it('shows unavailable connections without fake statistics', async () => {
    mockStatus.mockResolvedValue({ api: false, database: false });
    openApp();
    expect(await screen.findAllByText('Unavailable')).toHaveLength(2);
    expect(screen.getByText(/backend or database is unavailable/)).toBeInTheDocument();
  });
  it('refreshes the system check', async () => {
    openApp();
    await screen.findAllByText('Connected');
    mockStatus.mockResolvedValue({ api: true, database: false });
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByText('Unavailable')).toBeInTheDocument();
    expect(mockStatus).toHaveBeenCalledTimes(2);
  });
  it('navigates to the queue without inventing patient data', async () => {
    openApp();
    const navigation = screen.getByRole('navigation', { name: 'Main navigation' });
    fireEvent.click(within(navigation).getByRole('link', { name: 'Patient queue' }));
    expect(await screen.findByRole('heading', { name: 'Patient queue' })).toBeInTheDocument();
    expect(await screen.findByText('No patients waiting.')).toBeInTheDocument();
  });
  it('handles unknown routes', () => {
    openApp('/unknown');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
