import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';
import { getSystemStatus } from './system';

vi.mock('./client', () => ({ api: { get: vi.fn() } }));
const get = vi.mocked(api.get);
beforeEach(() => { get.mockReset(); });

describe('system health contract', () => {
  it('requires the Express health and readiness response shapes', async () => {
    get.mockResolvedValueOnce({ data: { data: { status: 'ok', service: 'clinicflow-backend' } } });
    get.mockResolvedValueOnce({ data: { data: { status: 'ready', database: 'connected' } } });
    expect(await getSystemStatus()).toEqual({ api: true, database: true });
    expect(get).toHaveBeenCalledWith('/health', { signal: undefined });
    expect(get).toHaveBeenCalledWith('/ready', { signal: undefined });
  });
  it('distinguishes database outage from API outage', async () => {
    get.mockResolvedValueOnce({ data: { data: { status: 'ok', service: 'clinicflow-backend' } } });
    get.mockRejectedValueOnce(new Error('503'));
    expect(await getSystemStatus()).toEqual({ api: true, database: false });
  });
  it('does not treat a static HTML response as a working API', async () => {
    get.mockResolvedValue({ data: '<html>not an API</html>' });
    expect(await getSystemStatus()).toEqual({ api: false, database: false });
  });
});
