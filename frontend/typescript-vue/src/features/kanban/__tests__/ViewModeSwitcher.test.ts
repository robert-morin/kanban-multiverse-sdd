import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ViewModeSwitcher from '../components/ViewModeSwitcher.vue';

describe('ViewModeSwitcher', () => {
  it('emits list mode on click', async () => {
    const { emitted } = render(ViewModeSwitcher, {
      props: { value: 'board' },
    });

    await fireEvent.click(screen.getByRole('button', { name: 'List' }));
    expect(emitted()['change']).toHaveLength(1);
  });
});
