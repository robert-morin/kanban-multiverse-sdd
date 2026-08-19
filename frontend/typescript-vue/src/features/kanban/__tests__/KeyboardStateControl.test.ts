import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import KeyboardStateControl from '../components/KeyboardStateControl.vue';

const task = {
  id: 101,
  title: 'Plan release',
  description: '',
  state: 'To Do' as const,
  createdAt: '2026-01-10T09:00:00.000Z',
  updatedAt: '2026-01-10T09:00:00.000Z',
  tags: [],
};

describe('KeyboardStateControl', () => {
  it('emits a state movement from the select control', async () => {
    const { emitted } = render(KeyboardStateControl, { props: { task } });
    await fireEvent.update(screen.getByLabelText('Move task'), 'Done');
    expect(emitted().move).toEqual([[101, 'Done']]);
  });
});
