import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TaskCard } from '../components/TaskCard';
import type { Task } from '../../types';

const task: Task = {
  id: 205,
  title: 'Fix login bug',
  description: 'Reproduce and resolve the login issue.',
  state: 'In Progress',
  createdAt: '2026-01-11T09:00:00.000Z',
  updatedAt: '2026-01-12T14:30:00.000Z',
  tags: ['Bug', 'frontend'],
};

describe('TaskCard', () => {
  it('renders a task and opens the modal on click', () => {
    const onClick = vi.fn();
    render(<TaskCard task={task} onClick={onClick} />);

    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Bug')).toBeInTheDocument();
    expect(screen.getByText('frontend')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledWith(task);
  });
});
