import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { orderTasksForList } from '../utils/ordering';
import type { Task } from '../../types';

const tasks: Task[] = [
  { id: 9, title: 'Zebra', description: '', state: 'Done', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', tags: [] },
  { id: 2, title: 'apple', description: '', state: 'To Do', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', tags: [] },
  { id: 6, title: 'BANANA', description: '', state: 'In Progress', createdAt: '2026-01-02T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z', tags: [] },
  { id: 5, title: 'Éclair', description: '', state: 'Done', createdAt: '2026-01-03T00:00:00.000Z', updatedAt: '2026-01-03T00:00:00.000Z', tags: [] },
  { id: 3, title: 'APPLE', description: '', state: 'To Do', createdAt: '2026-01-04T00:00:00.000Z', updatedAt: '2026-01-04T00:00:00.000Z', tags: [] },
  { id: 1, title: 'banana', description: '', state: 'To Do', createdAt: '2026-01-05T00:00:00.000Z', updatedAt: '2026-01-05T00:00:00.000Z', tags: [] },
];

describe('List ordering', () => {
  it('sorts by normalized title case-insensitively and then by ID ascending', () => {
    const ordered = orderTasksForList(tasks);

    expect(ordered.map((task) => task.id)).toEqual([2, 3, 1, 6, 5, 9]);
  });
});
