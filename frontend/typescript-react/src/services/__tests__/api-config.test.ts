import { describe, expect, it, vi } from 'vitest';
import { resolveApiUrl } from '../api';

describe('React API URL configuration', () => {
  it('uses a same-origin path when no backend URL is configured', () => {
    vi.stubEnv('VITE_BACKEND_BASE_URL', '');

    expect(resolveApiUrl('/api/v1/health')).toBe('/api/v1/health');
  });

  it('preserves an explicitly configured absolute backend URL', () => {
    vi.stubEnv('VITE_BACKEND_BASE_URL', 'http://backend-host:5000');

    expect(resolveApiUrl('/api/v1/health')).toBe('http://backend-host:5000/api/v1/health');
  });
});
