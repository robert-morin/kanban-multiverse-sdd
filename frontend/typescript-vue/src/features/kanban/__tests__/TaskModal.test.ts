import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import TaskModal from '../components/TaskModal.vue';

describe('TaskModal', () => {
  it('validates the title before save', async () => {
    const { emitted } = render(TaskModal, {
      props: {
        mode: 'create',
        task: null,
        open: true,
      },
    });

    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Title is required.')).toBeInTheDocument();

    await fireEvent.update(screen.getByLabelText('Title'), 'Valid task');
    await fireEvent.update(screen.getByLabelText('Tags'), 'alpha, beta');
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(emitted()['save']).toHaveLength(1);
  });
});
