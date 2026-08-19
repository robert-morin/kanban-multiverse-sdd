import { describe, expect, it } from 'vitest';
import { orderTasksForBoard, orderTasksForList } from '../ordering';
import type { Task } from '../../../../types';

const task = (id: number, title: string, state: Task['state'], updatedAt: string): Task => ({
  id,
  title,
  description: '',
  state,
  createdAt: updatedAt,
  updatedAt,
  tags: [],
});

describe('ordering utilities', () => {
  it('orders board tasks by state, newest update, then ID', () => {
    const result = orderTasksForBoard([
      task(205, 'Older', 'To Do', '2026-01-01T00:00:00.000Z'),
      task(101, 'Newer', 'To Do', '2026-01-02T00:00:00.000Z'),
      task(309, 'Done', 'Done', '2026-01-03T00:00:00.000Z'),
    ]);
    expect(result['To Do'].map(({ id }) => id)).toEqual([101, 205]);
    expect(result.Done.map(({ id }) => id)).toEqual([309]);
  });

  it('orders lists by normalized case-insensitive title, then ID', () => {
    const result = orderTasksForList([
      task(205, 'zebra', 'To Do', '2026-01-01T00:00:00.000Z'),
      task(101, 'Éclair', 'To Do', '2026-01-01T00:00:00.000Z'),
      task(102, 'e\u0301clair', 'To Do', '2026-01-01T00:00:00.000Z'),
    ]);
    expect(result.map(({ id }) => id)).toEqual([101, 102, 205]);
  });
});
