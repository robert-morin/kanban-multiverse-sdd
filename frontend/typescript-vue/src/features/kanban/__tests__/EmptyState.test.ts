import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import KanbanApp from '../KanbanApp.vue';

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/api/v1/board')) {
      return {
        ok: true,
        json: async () => ({ states: ['To Do', 'In Progress', 'Done'], tasks: [] }),
        headers: new Headers({ 'content-type': 'application/json' }),
      } as Response;
    }
    if (url.includes('/api/v1/metadata')) {
      return {
        ok: true,
        json: async () => ({ backendName: 'Spring Boot', backendFrameworkVersion: '3.3.3', backendApplicationVersion: '1.0.0-preview' }),
        headers: new Headers({ 'content-type': 'application/json' }),
      } as Response;
    }
    return {
      ok: true,
      json: async () => ({ status: 'ok' }),
      headers: new Headers({ 'content-type': 'application/json' }),
    } as Response;
  }));
});

describe('Empty state', () => {
  it('shows helpful empty states and keeps the create button visible', async () => {
    render(KanbanApp);

    await waitFor(() => expect(screen.getByText('Kanban Board')).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByText('Loading board…')).not.toBeInTheDocument());
    expect(screen.getByText('No tasks in To Do')).toBeInTheDocument();
    expect(screen.getByText('No tasks in In Progress')).toBeInTheDocument();
    expect(screen.getByText('No tasks in Done')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ New task' })).toBeInTheDocument();
  });
});
