import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import BoardView from '../components/BoardView.vue';

const tasks = [
  { id: 101, title: 'Plan release', description: '', state: 'To Do', createdAt: '2026-01-10T09:00:00.000Z', updatedAt: '2026-01-10T09:00:00.000Z', tags: ['planning'] },
  { id: 205, title: 'Fix login bug', description: '', state: 'In Progress', createdAt: '2026-01-11T09:00:00.000Z', updatedAt: '2026-01-12T14:30:00.000Z', tags: ['bug'] },
  { id: 309, title: 'Write documentation', description: '', state: 'Done', createdAt: '2026-01-09T12:00:00.000Z', updatedAt: '2026-01-13T16:00:00.000Z', tags: ['docs'] },
  { id: 412, title: 'Review API contract', description: '', state: 'To Do', createdAt: '2026-01-12T08:00:00.000Z', updatedAt: '2026-01-12T08:00:00.000Z', tags: ['backend'] },
];

describe('BoardView', () => {
  it('renders the fixed states', () => {
    render(BoardView, { props: { tasks } });
    expect(screen.getByTestId('board-column-To Do')).toBeInTheDocument();
    expect(screen.getByTestId('board-column-In Progress')).toBeInTheDocument();
    expect(screen.getByTestId('board-column-Done')).toBeInTheDocument();
  });
});
