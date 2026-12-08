import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PatientsPage from './PatientsPage';
import { listPatients, createPatient } from '../api/patients';

vi.mock('../api/patients', () => ({ listPatients: vi.fn(), createPatient: vi.fn() }));
const list = vi.mocked(listPatients);
const create = vi.mocked(createPatient);
const patient = { id: 'demo-id', displayName: 'Demo Patient 01', demoReference: 'DEMO-001', createdAt: '2026-12-09T00:00:00Z' };

beforeEach(() => {
  list.mockReset();
  create.mockReset();
  list.mockResolvedValue([]);
  create.mockResolvedValue(patient);
});

function fill(name = patient.displayName, reference = patient.demoReference) {
  fireEvent.change(screen.getByLabelText('Fictional display name'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Demo reference'), { target: { value: reference } });
  fireEvent.click(screen.getByRole('button', { name: 'Register patient' }));
}

describe('Patient registration', () => {
  it('shows empty directory and registers a patient then refreshes', async () => {
    list.mockResolvedValueOnce([]).mockResolvedValueOnce([patient]);
    render(<PatientsPage />);
    await screen.findByText(/No demo patients yet/);
    fill();
    expect(await screen.findByText('Demo Patient 01 registered successfully.')).toBeInTheDocument();
    expect(await screen.findByText('DEMO-001')).toBeInTheDocument();
    expect(create).toHaveBeenCalledWith({ displayName: patient.displayName, demoReference: patient.demoReference });
    expect(list).toHaveBeenCalledTimes(2);
  });
  it('rejects names outside the fictional naming convention', async () => {
    render(<PatientsPage />);
    await screen.findByText(/No demo patients yet/);
    fill('Jane Smith');
    expect(screen.getByRole('alert')).toHaveTextContent('Use Demo Patient');
    expect(create).not.toHaveBeenCalled();
  });
  it('shows failed submission and keeps the entered reference', async () => {
    create.mockRejectedValueOnce(new Error('Network failure'));
    render(<PatientsPage />);
    await screen.findByText(/No demo patients yet/);
    fill();
    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred.');
    expect(screen.getByLabelText('Demo reference')).toHaveValue('DEMO-001');
    expect(list).toHaveBeenCalledTimes(1);
  });
  it('retries a failed directory request', async () => {
    list.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([patient]);
    render(<PatientsPage />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register patient' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByText('DEMO-001')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Register patient' })).toBeEnabled());
  });
});
