import type { Task, WorkflowState } from '../../types';

const STATE_ORDER: Record<WorkflowState, number> = {
  'To Do': 0,
  'In Progress': 1,
  Done: 2,
};

function normalizeTitle(value: string): string {
  return value.normalize('NFC').toLocaleLowerCase();
}

export function orderTasksForBoard(tasks: Task[]): Record<WorkflowState, Task[]> {
  const buckets: Record<WorkflowState, Task[]> = {
    'To Do': [],
    'In Progress': [],
    Done: [],
  };

  for (const task of [...tasks].sort((a, b) => {
    const stateDiff = STATE_ORDER[a.state] - STATE_ORDER[b.state];
    if (stateDiff !== 0) return stateDiff;
    const updatedDiff = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    if (updatedDiff !== 0) return updatedDiff;
    return a.id - b.id;
  })) {
    buckets[task.state].push(task);
  }

  return buckets;
}

export function orderTasksForList(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const titleDiff = normalizeTitle(a.title).localeCompare(normalizeTitle(b.title));
    if (titleDiff !== 0) return titleDiff;
    return a.id - b.id;
  });
}
