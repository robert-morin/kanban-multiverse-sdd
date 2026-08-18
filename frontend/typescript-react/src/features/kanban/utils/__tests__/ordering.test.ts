import { describe, expect, it } from 'vitest';
import { orderTasksForBoard, orderTasksForList } from '../ordering';
import type { Task } from '../../../types';

const baseTasks: Task[] = [
  { id: 101, title: 'Plan release', description: '', state: 'To Do', createdAt: '2026-01-10T09:00:00.000Z', updatedAt: '2026-01-10T09:00:00.000Z', tags: ['planning'] },
  { id: 205, title: 'Fix login bug', description: '', state: 'In Progress', createdAt: '2026-01-11T09:00:00.000Z', updatedAt: '2026-01-12T14:30:00.000Z', tags: ['bug'] },
  { id: 309, title: 'Write documentation', description: '', state: 'Done', createdAt: '2026-01-09T12:00:00.000Z', updatedAt: '2026-01-13T16:00:00.000Z', tags: ['docs'] },
  { id: 412, title: 'Review API contract', description: '', state: 'To Do', createdAt: '2026-01-12T08:00:00.000Z', updatedAt: '2026-01-12T08:00:00.000Z', tags: ['backend'] },
  { id: 518, title: 'Prepare demo', description: '', state: 'In Progress', createdAt: '2026-01-13T10:00:00.000Z', updatedAt: '2026-01-13T10:00:00.000Z', tags: ['demo'] },
];

describe('ordering utilities', () => {
  it('orders board tasks by state then updatedAt descending then id ascending', () => {
    const ordered = orderTasksForBoard(baseTasks);
    expect(ordered['To Do'].map((task) => task.id)).toEqual([412, 101]);
    expect(ordered['In Progress'].map((task) => task.id)).toEqual([518, 205]);
    expect(ordered.Done.map((task) => task.id)).toEqual([309]);
  });

  it('orders list tasks by title case-insensitive then id ascending', () => {
    const ordered = orderTasksForList([
      { ...baseTasks[0], title: 'Zebra' },
      { ...baseTasks[0], id: 99, title: 'cafe' },
      { ...baseTasks[0], id: 100, title: 'Cafe' },
      { ...baseTasks[0], id: 101, title: 'apple' },
      { ...baseTasks[0], id: 102, title: 'año' },
    ]);
    expect(ordered.map((task) => task.title)).toEqual(['año', 'apple', 'cafe', 'Cafe', 'Zebra']);
  });
});
