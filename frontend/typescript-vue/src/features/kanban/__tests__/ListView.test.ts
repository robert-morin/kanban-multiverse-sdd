import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ListView from '../components/ListView.vue';

const tasks = [
  { id: 205, title: 'Fix login bug', description: '', state: 'In Progress', createdAt: '2026-01-11T09:00:00.000Z', updatedAt: '2026-01-12T14:30:00.000Z', tags: ['bug'] },
  { id: 101, title: 'Plan release', description: '', state: 'To Do', createdAt: '2026-01-10T09:00:00.000Z', updatedAt: '2026-01-10T09:00:00.000Z', tags: ['planning'] },
  { id: 412, title: 'Review API contract', description: '', state: 'To Do', createdAt: '2026-01-12T08:00:00.000Z', updatedAt: '2026-01-12T08:00:00.000Z', tags: ['backend'] },
];

describe('ListView', () => {
  it('shows rows with the task details', () => {
    render(ListView, { props: { tasks } });
    expect(screen.getByText('Plan release')).toBeInTheDocument();
    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Review API contract')).toBeInTheDocument();
  });
});
