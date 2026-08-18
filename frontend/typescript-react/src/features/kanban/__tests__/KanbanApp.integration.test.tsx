import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KanbanApp } from '../KanbanApp';
import { TaskProvider } from '../context/TaskContext';

const board = {
  states: ['To Do', 'In Progress', 'Done'],
  tasks: [
    { id: 101, title: 'Plan release', description: 'Prepare the local release checklist.', state: 'To Do', createdAt: '2026-01-10T09:00:00.000Z', updatedAt: '2026-01-10T09:00:00.000Z', tags: ['planning', 'release'] },
    { id: 205, title: 'Fix login bug', description: 'Reproduce and resolve the sample login issue.', state: 'In Progress', createdAt: '2026-01-11T09:00:00.000Z', updatedAt: '2026-01-12T14:30:00.000Z', tags: ['Bug', 'frontend'] },
  ],
};

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/api/v1/board')) {
      return Promise.resolve({ ok: true, json: async () => board, headers: new Headers({ 'content-type': 'application/json' }) } as Response);
    }
    if (url.includes('/api/v1/metadata')) {
      return Promise.resolve({ ok: true, json: async () => ({ backendName: 'Spring Boot', backendFrameworkVersion: '3.3.3', backendApplicationVersion: '1.0.0' }), headers: new Headers({ 'content-type': 'application/json' }) } as Response);
    }
    return Promise.resolve({ ok: true, json: async () => ({ status: 'ok' }), headers: new Headers({ 'content-type': 'application/json' }) } as Response);
  }));
});

describe('KanbanApp integration', () => {
  it('renders seed data and supports board switching', async () => {
    render(
      <TaskProvider>
        <KanbanApp />
      </TaskProvider>,
    );

    await waitFor(() => expect(screen.getByText('Kanban Board')).toBeInTheDocument());
    expect(screen.getByText('Plan release')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByTestId('list-view')).toBeInTheDocument();
  });
});
