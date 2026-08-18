import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import TaskCard from '../components/TaskCard.vue';

const task = {
  id: 205,
  title: 'Fix login bug',
  description: 'Reproduce and resolve the login issue.',
  state: 'In Progress',
  createdAt: '2026-01-11T09:00:00.000Z',
  updatedAt: '2026-01-12T14:30:00.000Z',
  tags: ['Bug', 'frontend'],
};

describe('TaskCard', () => {
  it('renders task data and emits select', async () => {
    const { emitted } = render(TaskCard, {
      props: { task },
    });

    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Bug')).toBeInTheDocument();

    await fireEvent.click(screen.getByRole('button'));
    expect(emitted()['select']).toHaveLength(1);
  });
});
