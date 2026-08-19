import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BoardView } from '../components/BoardView';
import { ListView } from '../components/ListView';
import type { Task } from '../../types';

const tasks: Task[] = [
  { id: 101, title: 'Plan release', description: 'Prepare the local release checklist.', state: 'To Do', createdAt: '2026-01-10T09:00:00.000Z', updatedAt: '2026-01-10T09:00:00.000Z', tags: ['planning', 'release'] },
  { id: 205, title: 'Fix login bug', description: 'Reproduce and resolve the sample login issue.', state: 'In Progress', createdAt: '2026-01-11T09:00:00.000Z', updatedAt: '2026-01-12T14:30:00.000Z', tags: ['Bug', 'frontend'] },
  { id: 309, title: 'Write documentation', description: 'Document the local setup and API workflow.', state: 'Done', createdAt: '2026-01-09T12:00:00.000Z', updatedAt: '2026-01-13T16:00:00.000Z', tags: ['docs'] },
  { id: 412, title: 'Review API contract', description: 'Compare both backend responses against the shared contract.', state: 'To Do', createdAt: '2026-01-12T08:00:00.000Z', updatedAt: '2026-01-12T08:00:00.000Z', tags: ['backend', 'API'] },
  { id: 518, title: 'Prepare demo', description: 'Prepare a short technology comparison walkthrough.', state: 'In Progress', createdAt: '2026-01-13T10:00:00.000Z', updatedAt: '2026-01-13T10:00:00.000Z', tags: ['demo'] },
];

describe('View parity', () => {
  it('keeps the board and list views aligned for the same task set', () => {
    render(
      <>
        <BoardView tasks={tasks} onTaskClick={() => undefined} />
        <ListView tasks={tasks} onTaskClick={() => undefined} />
      </>,
    );

    for (const task of tasks) {
      expect(screen.getAllByText(task.title).length).toBeGreaterThan(0);
    }

    const rowText = screen.getAllByRole('row').map((row) => row.textContent ?? '').join('\n');
    for (const task of tasks) {
      expect(rowText).toContain(task.title);
    }
  });
});
