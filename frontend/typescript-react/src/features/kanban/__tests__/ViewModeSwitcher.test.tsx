import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ViewModeSwitcher } from '../components/ViewModeSwitcher';

describe('ViewModeSwitcher', () => {
  it('switches between board and list views', () => {
    const onChange = vi.fn();
    render(<ViewModeSwitcher value="board" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    expect(onChange).toHaveBeenCalledWith('list');
  });
});
