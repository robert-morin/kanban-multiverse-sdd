import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TaskModal } from '../components/TaskModal';

describe('TaskModal', () => {
  it('creates tasks and validates title', () => {
    const onSave = vi.fn();
    render(
      <TaskModal
        mode="create"
        task={null}
        open={true}
        onClose={() => undefined}
        onSave={onSave}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Title is required.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Valid task' } });
    fireEvent.change(screen.getByLabelText('Tags'), { target: { value: 'alpha, beta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith({
      title: 'Valid task',
      description: '',
      state: 'To Do',
      tags: ['alpha', 'beta'],
    });
  });
});
